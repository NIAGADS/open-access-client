import useSWR, { unstable_serialize } from "swr";
import useSWRSubscription, { type SWRSubscriptionOptions } from "swr/subscription";
import type { DataSourceConfig, TableViewConfig } from "./types";
import type { TableData } from "../types";

// Cache by the requested data, not the tab ID, so separate views can share one request.
// Include the selector: the same URL can produce different row arrays after adaptation.
function sourceKey(source: DataSourceConfig) {
    return source.type === "custom"
        ? ["niagads/table", "custom", source.cacheKey, source.stream === true]
        : ["niagads/table", source.type, source.type === "file" ? source.path : source.url, source.select];
}

// This is only an identity tag for header counts, not a second data cache.
// Reuse SWR's serialization so replacing a source also invalidates its old count.
export function tableDataKey(config: TableViewConfig): string {
    return config.dataSource ? unstable_serialize(sourceKey(config.dataSource)) : "static";
}

async function loadRows(
    source: DataSourceConfig,
    signal = new AbortController().signal,
    onRowsRecevied?: (rows: TableData) => void
): Promise<TableData> {
    // A request belongs to SWR's shared cache, not a panel's lifetime. Do not abort it
    // on panel unmount: another subscriber may still need the result.
    let rows: unknown;
    if (source.type === "custom") {
        rows = await source.load(signal, onRowsRecevied);
    } else {
        const response = await fetch(source.type === "file" ? source.path : source.url, { signal });
        if (!response.ok) throw new Error(`Unable to load table data (HTTP ${response.status}).`);
        const json: unknown = await response.json();
        rows = source.select ? source.select(json) : json;
    }
    return validateRows(rows);
}

function validateRows(rows: unknown): TableData {
    if (!Array.isArray(rows)) throw new Error("The table data source must return an array of records.");
    return rows as TableData;
}

interface StreamState {
    data?: TableData;
    loading: boolean;
    error?: Error;
    retry: () => void;
}

function subscribeRows(source: DataSourceConfig, { next }: SWRSubscriptionOptions<StreamState, Error>) {
    let controller: AbortController;
    let rows: TableData | undefined;
    let disposed = false;

    // This closure belongs to the shared subscription, so Retry updates every subscriber.
    const start = async () => {
        if (disposed) return;
        controller?.abort();
        const current = new AbortController();
        controller = current;
        next(null, { data: rows, loading: true, retry: start });
        try {
            const result = await loadRows(source, current.signal, (received) => {
                if (current.signal.aborted) return;
                rows = validateRows(received);
                next(null, { data: rows, loading: true, retry: start });
            });
            if (current.signal.aborted) return;
            rows = result;
            next(null, { data: rows, loading: false, retry: start });
        } catch (error) {
            if (current.signal.aborted) return;
            next(null, { data: rows, loading: false, error: error as Error, retry: start });
        }
    };

    void start();
    return () => {
        disposed = true;
        controller.abort();
    };
}

/**
 * Share source resolution and SWR state between standalone and tabbed views.
 * Subscribing here does not mount Table or its filters; SWR owns the data cache.
 */
export function useTableData(config: TableViewConfig, enabled = true) {
    const source = config.dataSource;
    const streaming = source?.type === "custom" && source.stream === true;
    const request = useSWR<TableData, Error>(
        // A null key disables the request for static data or an unvisited onSelect tab.
        source && enabled && !streaming ? sourceKey(source) : null,
        source ? () => loadRows(source) : null,
        {
            // Keep table contents stable during review; retries are explicitly user-driven.
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
            revalidateIfStale: false,
            shouldRetryOnError: false,
        }
    );
    const subscription = useSWRSubscription<StreamState, Error>(
        source && enabled && streaming ? sourceKey(source) : null,
        (_: unknown, options: SWRSubscriptionOptions<StreamState, Error>) => subscribeRows(source!, options)
    );
    if (streaming) {
        return {
            data: subscription.data?.data,
            loading: enabled && (subscription.data?.loading ?? true),
            error: subscription.data?.error,
            retry: () => subscription.data?.retry(),
        };
    }
    return {
        data: source ? request.data : config.data,
        loading: !!source && enabled && request.isLoading,
        error: source ? request.error : undefined,
        retry: () => {
            // SWR exposes a failed retry through request.error; avoid an unhandled promise
            // rejection from the button handler while keeping the error visible in the UI.
            void request.mutate().catch(() => undefined);
        },
    };
}

export type TableDataState = ReturnType<typeof useTableData>;
