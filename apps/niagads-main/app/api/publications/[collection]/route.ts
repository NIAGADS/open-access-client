import { URLS } from "@/data/url_ref";
import { parsePubMedPublications } from "./pubmed";
import { getCachePaths, readCachedResponse, writeCachedResponse, type CachePaths } from "../../cache";
import type { Publication, PublicationStreamEvent } from "@/types/publications";

const ZOTERO_PAGE_SIZE = 100;
const PUBMED_BATCH_SIZE = 100;
const PUBLICATIONS_CACHE_VERSION = "mesh-ids-v1";
const EXTERNAL_REQUEST_ATTEMPTS = 3;
const RETRY_DELAY_MS = 250;

interface ZoteroItem {
    data?: { extra?: string };
}

interface ZoteroPage {
    pmids: string[];
    total: number;
}

interface PublicationsRouteContext {
    params: Promise<{ collection: string }>;
}

const zoteroItemsUrl = (collection: string) => {
    const [groupId, collectionId] = collection.split("-");
    return new URL(`${URLS.ZOTERO_API}/groups/${groupId}/collections/${collectionId}/items`);
};

const zoteroHeaders = () => {
    const apiKey = process.env.ZOTERO_API_KEY;
    if (!apiKey) throw new Error("The Zotero API key is not configured.");
    return { "Zotero-API-Key": apiKey, "Zotero-API-Version": "3" };
};

const fetchWithRetry = async (url: URL, init: RequestInit): Promise<Response> => {
    for (let attempt = 0; attempt < EXTERNAL_REQUEST_ATTEMPTS; attempt += 1) {
        try {
            const response = await fetch(url, init);
            const retryable = response.status === 429 || response.status >= 500;
            if (!retryable || attempt === EXTERNAL_REQUEST_ATTEMPTS - 1) return response;
        } catch (error) {
            if (attempt === EXTERNAL_REQUEST_ATTEMPTS - 1) throw error;
        }

        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * 2 ** attempt));
    }

    throw new Error("Unable to complete external request.");
};

const extractZoteroNote = (note: string | undefined, field: string) =>
    note
        ?.replaceAll("\\n", "\n")
        .match(new RegExp(`(?:^|\\r?\\n)${field}:\\s*([^\\r\\n]+)`, "i"))?.[1]
        ?.trim() || null;

/**
 * Checks Zotero directly using a one-item request instead of downloading the
 * collection. Returns a freshness marker combining Last-Modified-Version and
 * Total-Results; if Zotero omits the version, only count changes are detectable.
 * The route checks this before reading cached data and again after rebuilding
 * to avoid saving results under a revision that changed during retrieval.
 * Throws on upstream failure or an invalid count so GET can use saved data.
 */
const checkZoteroCollectionRevision = async (collection: string): Promise<string> => {
    const url = zoteroItemsUrl(collection);
    url.searchParams.set("limit", "1");
    const response = await fetchWithRetry(url, { headers: zoteroHeaders(), cache: "no-store" });
    if (!response.ok) throw new Error(`Zotero request failed with status ${response.status}.`);
    const total = response.headers.get("Total-Results");
    const version = response.headers.get("Last-Modified-Version");
    if (total === null || !/^\d+$/.test(total)) {
        throw new Error("Zotero did not return a valid collection count.");
    }
    return `${PUBLICATIONS_CACHE_VERSION}:${version ?? ""}:${total}`;
};

const fetchZoteroPage = async (collection: string, start: number): Promise<ZoteroPage> => {
    const pmids = new Set<string>();
    const url = zoteroItemsUrl(collection);
    url.searchParams.set("format", "json");
    url.searchParams.set("include", "data");
    url.searchParams.set("start", String(start));
    url.searchParams.set("limit", String(ZOTERO_PAGE_SIZE));

    const response = await fetchWithRetry(url, { headers: zoteroHeaders(), cache: "no-store" });
    if (!response.ok) throw new Error(`Zotero request failed with status ${response.status}.`);

    const page: ZoteroItem[] = await response.json();
    if (!Array.isArray(page)) throw new Error("Zotero returned an unexpected response format.");
    for (const item of page) {
        const note = item.data?.extra;
        const pmid = extractZoteroNote(note, "PMID")?.match(/\d+/)?.[0];
        if (pmid) pmids.add(pmid);
    }

    const total = Number(response.headers.get("total-results"));
    if (!Number.isFinite(total)) throw new Error("Zotero did not return a valid collection count.");
    return { pmids: [...pmids], total };
};

const fetchPubMedPublications = async (
    pmids: string[],
    onBatchReceived: (publications: Publication[]) => void
): Promise<Publication[]> => {
    const publications: Publication[] = [];
    for (let start = 0; start < pmids.length; start += PUBMED_BATCH_SIZE) {
        const url = new URL(URLS.PUBMED_EUTILS_EFETCH);
        url.searchParams.set("db", "pubmed");
        url.searchParams.set("id", pmids.slice(start, start + PUBMED_BATCH_SIZE).join(","));
        url.searchParams.set("retmode", "xml");
        const response = await fetchWithRetry(url, { cache: "no-store" });
        if (!response.ok) throw new Error(`PubMed E-utilities request failed with status ${response.status}.`);

        const batch = parsePubMedPublications(await response.text());
        publications.push(...batch);
        onBatchReceived(batch);
    }
    return publications;
};

const loadCollection = async (
    collection: string,
    onBatchReceived: (publications: Publication[]) => void
): Promise<Publication[]> => {
    const publicationRequests: Promise<Publication[] | Error>[] = [];
    let start = 0;
    let total = 0;

    do {
        const page = await fetchZoteroPage(collection, start);
        total = page.total;
        // Start this page's PubMed request before retrieving the next Zotero page.
        // Capture failures immediately so an early rejection is not unhandled
        // while subsequent Zotero pages are still being fetched.
        publicationRequests.push(
            fetchPubMedPublications(page.pmids, onBatchReceived).catch((error) =>
                error instanceof Error ? error : new Error(String(error))
            )
        );
        start += ZOTERO_PAGE_SIZE;
    } while (start < total);

    const publications: Publication[] = [];
    for (const result of await Promise.all(publicationRequests)) {
        if (result instanceof Error) throw result;
        publications.push(...result);
    }
    return publications.sort((a, b) => Number(b.year ?? 0) - Number(a.year ?? 0));
};

export async function GET(_: Request, { params }: PublicationsRouteContext) {
    const encoder = new TextEncoder();
    let finished = false;

    const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
            let collection: string | undefined;
            let paths: CachePaths | undefined;

            const emit = (message: PublicationStreamEvent) => {
                if (!finished) controller.enqueue(encoder.encode(`${JSON.stringify(message)}\n`));
            };

            try {
                ({ collection } = await params);
                paths = getCachePaths("publications", collection);

                const revision = await checkZoteroCollectionRevision(collection);
                const cached = await readCachedResponse(paths, revision);

                if (cached !== null) {
                    emit({ event: "publications_batch", data: JSON.parse(cached) as Publication[] });
                } else {
                    const publications = await loadCollection(collection, (batch) => {
                        emit({ event: "publications_batch", data: batch });
                    });

                    if ((await checkZoteroCollectionRevision(collection)) !== revision) {
                        throw new Error("The Zotero collection changed while loading publications.");
                    }

                    await writeCachedResponse(paths, revision, JSON.stringify(publications));
                }

                emit({ event: "publications_refresh_complete" });
            } catch (error) {
                console.error("Unable to refresh publications:", { collection }, error);

                const cached = paths ? await readCachedResponse(paths) : null;

                if (cached !== null) {
                    emit({
                        event: "publications_refresh_failed_using_cached_snapshot",
                        data: JSON.parse(cached) as Publication[],
                    });
                } else {
                    emit({
                        event: "publications_refresh_failed",
                        message: "Unable to load publications.",
                    });
                }
            } finally {
                if (!finished) {
                    finished = true;
                    controller.close();
                }
            }
        },
        cancel() {
            finished = true;
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "application/x-ndjson",
            "Cache-Control": "no-store",
        },
    });
}
