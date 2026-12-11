import { acceptedCategory } from "vanilla-cookieconsent";

export type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;

export function trackEvent(eventName: string, parameters: AnalyticsEventParams = {}): void {
    if (typeof window === "undefined" || !acceptedCategory("analytics")) {
        return;
    }

    const analyticsWindow = window as Window & {
        dataLayer?: Record<string, unknown>[];
    };

    analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];

    analyticsWindow.dataLayer.push({
        ...parameters,
        event: eventName,
    });
}

export const ANALYTICS_EVENTS = {
    RESOURCE_SEARCH: "resource_search",
    RESOURCE_VIEW: "resource_view",
    RESOURCE_CLICK: "resource_click",
    SEARCH_RESULT_CLICK: "search_result_click",
    FILE_DOWNLOAD: "file_download",
    DATA_ACCESS_REQUEST_START: "data_access_request_start",
} as const;
