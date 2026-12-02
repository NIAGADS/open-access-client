export type AnalyticsEventParams = Record<
    string,
    string | number | boolean | undefined
>;

export function trackEvent(
    eventName: string,
    parameters: AnalyticsEventParams = {}
): void {
    if (typeof window === "undefined") {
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

export { ANALYTICS_EVENTS } from "./events";