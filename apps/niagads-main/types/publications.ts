export interface LinkEntry {
    value?: string;
    url: string;
    displayText?: string;
}

export interface Publication {
    title: string;
    authors: string[];
    journal: string;
    year: number;
    publicationType: string;
    pmid: LinkEntry;
    doi: LinkEntry | null;
    pmcid: LinkEntry | null;
    keywords: LinkEntry[] | null;
    grants: string[] | null;
}

export type PublicationStreamEvent =
    | { event: "publications_batch"; data: Publication[] }
    | { event: "publications_refresh_complete" }
    | { event: "publications_refresh_failed_using_cached_snapshot"; data: Publication[] }
    | { event: "publications_refresh_failed"; message: string };
