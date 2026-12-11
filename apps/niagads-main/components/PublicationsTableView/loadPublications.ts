import type { Publication, PublicationStreamEvent } from "@/types/publications";

export const loadPublications = async (
    url: string,
    signal: AbortSignal,
    onRowsReceived?: (rows: any) => void
): Promise<any> => {
    try {
        const response = await fetch(url, { signal });
        if (!response.ok || !response.body) throw new Error();

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let rows: Publication[] = [];

        try {
            while (true) {
                const { value, done } = await reader.read();
                buffer += done ? decoder.decode() + "\n" : decoder.decode(value, { stream: true });

                let newline = buffer.indexOf("\n");
                while (newline !== -1) {
                    const line = buffer.slice(0, newline).trim();
                    buffer = buffer.slice(newline + 1);

                    if (line) {
                        const message = JSON.parse(line) as PublicationStreamEvent;

                        switch (message.event) {
                            case "publications_batch":
                                if (!Array.isArray(message.data)) throw new Error();
                                rows = [...rows, ...message.data].sort(
                                    (a, b) => Number(b.year ?? 0) - Number(a.year ?? 0)
                                );
                                onRowsReceived?.(rows);
                                break;

                            case "publications_refresh_complete":
                                return [...rows].sort((a, b) => Number(b.year ?? 0) - Number(a.year ?? 0));

                            case "publications_refresh_failed_using_cached_snapshot":
                                if (!Array.isArray(message.data)) throw new Error();
                                return message.data;

                            default:
                                throw new Error();
                        }
                    }

                    newline = buffer.indexOf("\n");
                }

                if (done) throw new Error();
            }
        } finally {
            try {
                await reader.cancel();
            } finally {
                reader.releaseLock();
            }
        }
    } catch {
        throw new Error("Unable to load all publications. Please retry.");
    }
};
