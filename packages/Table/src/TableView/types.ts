import type { TableData } from "../types";
import type { TableProps } from "../Table";

// File paths must be served URLs (e.g. /data/table.json), not repository filesystem paths.
type JsonDataSource = {
    /** Extract rows when the JSON response is not already a TableData array. */
    select?: (response: unknown) => TableData;
} & ({ type: "file"; path: string } | { type: "endpoint"; url: string });

export type DataSourceConfig =
    | JsonDataSource
    | {
          type: "custom";
          /** A stable, unique SWR cache key for this request, including any parameters. */
          cacheKey: string;
          /** Enable incremental row updates. Defaults to false. */
          stream?: boolean;
          load: (signal: AbortSignal, onRowsRecevied?: (rows: TableData) => void) => Promise<TableData>;
      };

// Existing table options/columns are reused. The union prevents supplying both an
// already available row array and a remote source with competing ownership of the data.
export type TableViewConfig = Omit<TableProps, "data"> & {
    title?: string;
    description?: string;
} & ({ data: TableData; dataSource?: never } | { data?: never; dataSource: DataSourceConfig });

export interface TableTabConfig {
    id: string;
    label: string;
    /** Optional known total; otherwise use the loaded row count when available. */
    count?: number;
    table: TableViewConfig;
}

export interface TabbedTableConfig {
    tabs: TableTabConfig[];
    defaultTab?: string;
    /**
     * Background fetching is the default; onSelect waits until each tab is first selected.
     * Table/filter rendering waits until first selection in either mode.
     */
    fetchPolicy?: "background" | "onSelect";
}
