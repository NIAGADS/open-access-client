# Analytics utilities

Shared analytics utilities in `@niagads/common` for NIAGADS applications.

## Overview

This package provides standardized event tracking across the NIAGADS ecosystem, including NIAGADS Main, ADVP, GenomicsDB, and other applications.

The integration uses:

- **Google Tag Manager (GTM)** to manage tracking configuration and forward events.
- **Google Analytics 4 (GA4)** to collect and report analytics data.
- **@next/third-parties** to load GTM in Next.js applications.
- **@niagads/common** to standardize event names and tracking functions.

The goal is to maintain consistent analytics across applications while managing tracking configuration centrally.

## Architecture

```text
NIAGADS Application
        |
        v
@niagads/common
    trackEvent()
        |
        v
window.dataLayer
        |
        v
Google Tag Manager
        |
        v
Google Analytics 4
```

The shared package does not load GTM or communicate directly with Google Analytics. It pushes events into the browser's `dataLayer`.

Google Tag Manager is responsible for processing those events and forwarding them to the appropriate GA4 property.

## Installation

For applications within the monorepo:

```bash
npm install --workspace niagads-main @niagads/common
```

Replace `niagads-main` with the relevant workspace name.

Common provides `CookieConsent`, including its GTM and cookie consent dependencies, for Next.js applications.

The shared analytics package is framework-independent and can be used by other browser-based applications.

## Next.js Integration

Pass the GTM container ID from the server layout to the application's consent component. It loads GTM after analytics consent:

```tsx
import { CookieConsent } from "@niagads/common";

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const gtmId = process.env.GTM_ID;

    return (
        <html lang="en">
            <body>
                {children}
                <CookieConsent gtmId={gtmId} />
            </body>
        </html>
    );
}
```

Configure the container ID in the application's `.env.local` file:

```dotenv
GTM_ID=GTM-XXXXXXXX
```

Replace the placeholder with the actual GTM container ID.

Restart the development server after changing environment variables.

If `GTM_ID` is undefined or empty, the component will not load GTM.

For deployment, configure the environment variable in the hosting environment before building the application.

**Important:** Do not install a separate Google Analytics script when GTM is already managing the same tracking. This can cause duplicate events.

### Consent Updates in GTM

`CookieConsent` pushes the saved analytics preference to `window.dataLayer` during initialization and whenever consent changes, before updating GTM rendering:

```javascript
{
    event: "analytics_consent_update",
    analytics_allowed: true // false when analytics is declined
}
```

This event is pushed directly rather than through `trackEvent()`, so withdrawal is communicated even when custom tracking is disabled. Before acceptance, it remains queued without loading GTM.

The container administrator must configure and publish the following in GTM:

1. Create a Data Layer Variable named `Analytics Allowed` for `analytics_allowed` (version 2).
2. Create or reuse a Constant variable named `GA4 Measurement ID` containing the existing GA4 destination's `G-...` measurement ID. Use the same variable in the Google tag configuration.
3. Create a Custom Event trigger for `analytics_consent_update`.
4. Attach that trigger to a Custom HTML tag containing:

```html
<script>
    window["ga-disable-" + {{GA4 Measurement ID}}] = !{{Analytics Allowed}};
</script>
```

Set the tag firing option to **Once per event**, so both withdrawal and reacceptance update the flag. The GA4 measurement ID stays in GTM; no additional application environment variable is needed.

The application event alone does not disable already-running GA4 collection. The GTM listener must be published. Verify acceptance, withdrawal, and reacceptance using Tag Assistant and browser Network requests, without reloading. Configure equivalent handling for any additional analytics destinations in the container.

## Tracking Events

Import the shared tracking function and event definitions:

```typescript
import {
    trackEvent,
    ANALYTICS_EVENTS,
} from "@niagads/common";
```

### Example: Resource Click

Track navigation to another NIAGADS application:

```typescript
trackEvent(ANALYTICS_EVENTS.RESOURCE_CLICK, {
    app_name: "niagads-main",
    destination_app: "genomicsdb",
});
```

### Example: Resource Search

Track a gene search in ADVP:

```typescript
trackEvent(ANALYTICS_EVENTS.RESOURCE_SEARCH, {
    app_name: "advp",
    resource_type: "gene",
    result_count: 125,
});
```

### Standard Events

| Event | Description |
|---|---|
| `resource_search` | Search for a NIAGADS resource |
| `resource_view` | View a resource |
| `resource_click` | Click a resource link |
| `search_result_click` | Select a search result |
| `file_download` | Download a file |
| `data_access_request_start` | Begin a data access request |

These events are defined in `src/events.ts`.

Event names should be reused across applications to maintain consistent reporting.

**Important:** Defining an event in the package does not automatically configure it in GTM. Corresponding event tags, triggers, and parameters must be configured in Google Tag Manager.

Some interactions, such as file downloads, may already be tracked by GA4's enhanced measurement. Check existing tracking before implementing custom events to avoid duplication.

## Event Parameters

Event parameters provide additional context about user interactions.

Recommended parameters include:

| Parameter | Description | Example |
|---|---|---|
| `app_name` | Application generating the event | `niagads-main` |
| `resource_type` | Type of resource | `gene` |
| `destination_app` | Destination NIAGADS application | `genomicsdb` |
| `result_count` | Number of search results | `125` |

Use consistent parameter names and values across applications.

Additional parameters can be introduced as needed, but they should be documented and reviewed before implementation.

Not every parameter is required for every event.

## Application Identification

Custom events should include `app_name` to identify their source application.

Example values:

- `niagads-main`
- `advp`
- `genomicsdb`

The `app_name` parameter is registered in the development GA4 property as an event-scoped custom dimension called **Application Name**.

This allows events from different NIAGADS applications to be distinguished in GA4 reports.

The same custom dimension will need to be configured in the production GA4 property before production reporting uses it.

## Google Analytics Configuration

The NIAGADS ecosystem uses a shared Google Tag Manager container to manage analytics across applications.

Two existing GA4 properties are available:

### Development GA4

An existing GA4 property is currently used for development testing.

This property was originally configured for the NIAGADS main website. Before treating it as an isolated development property, verify that no production integrations still send data to it.

The current development Google tag is restricted to `localhost` using a Page Hostname trigger.

Additional development or staging hostnames can be configured as needed.

### Production GA4

The existing NIAGADS WordPress GA4 property is intended to serve as the production analytics property.

Reusing this property will preserve historical website analytics and provide continuity when the redesigned NIAGADS Main website replaces WordPress.

Production tracking for the new NIAGADS applications has not yet been configured.

### Configuration Management

Actual GA4 measurement IDs and GTM container IDs are not hardcoded in the shared analytics package.

- GTM container IDs are configured through application environment variables.
- GA4 measurement IDs are configured within Google Tag Manager.
- GTM tags and triggers control which GA4 property receives events.

Development and production traffic must be routed to the appropriate GA4 properties to avoid mixing testing activity with real visitor statistics.

## Testing

Analytics integrations should be tested before deployment.

### Testing Procedure

1. Run the application locally with the GTM environment variable configured.
2. Open Google Tag Manager and start **Preview** mode.
3. Connect Tag Assistant to the local application.
4. Trigger an event using `trackEvent()`.
5. Verify that the event appears in Tag Assistant.
6. Confirm that the appropriate GA4 tag fires.
7. Check the **Hits Sent** tab to verify the event was sent.
8. Open GA4 DebugView and confirm the event and its parameters.

### Resetting Cookie Consent in Development

To clear the saved consent choice and show the banner again, run this in the browser's DevTools console:

```javascript
document.cookie = "site_cookie_consent=; Max-Age=0; Path=/";
location.reload();
```

### Verified Integration

The initial integration was successfully tested using a temporary `analytics_test` event.

The test confirmed that:

- GTM loads correctly in NIAGADS Main.
- GA4 receives page views.
- The shared `trackEvent()` function pushes events into `window.dataLayer`.
- GTM recognizes custom events and fires the configured GA4 event tag.
- GA4 receives the custom event.
- The `app_name` parameter is correctly forwarded and received.

The temporary test component was removed after successful verification.

### Current Limitations

Only the temporary `analytics_test` custom event has been configured and verified in GTM.

The standardized resource events are defined in the shared package but do not yet have corresponding GTM configurations.

Real application event tracking still needs to be implemented and tested.

Page navigation should also be tested to verify that client-side routing does not generate duplicate page-view events.

## Privacy Considerations

NIAGADS applications may provide access to biomedical and research-related information. Analytics tracking should avoid collecting sensitive information.

Do not send:

- Personally identifiable information.
- Sensitive health information.
- Confidential research or controlled-access data.
- Potentially sensitive raw search queries.
- Authentication credentials or access tokens.

Review automatically collected page URLs, consent requirements, and event parameters before enabling production tracking.

Only collect information necessary to understand application usage and improve the user experience.

## Building

From the monorepo root:

```bash
npm run build --workspace @niagads/common
```

The package uses TypeScript and Rollup.

The Common build includes the analytics utilities and their type declarations in `dist/`.

The generated files are not committed to the repository.

After modifying the shared analytics package, rebuild it before testing changes in consuming applications.

## Current Status

### Completed

- Shared analytics utilities provided by `@niagads/common`.
- TypeScript and Rollup build configured and verified.
- Google Tag Manager integrated into NIAGADS Main using `@next/third-parties`.
- Development page-view tracking verified.
- Custom event tracking tested successfully.
- `app_name` parameter verified in GA4.
- `app_name` registered as a development GA4 custom dimension.
- Standardized event names defined.
- Temporary testing code removed.

### Pending

- Verify that the development GA4 property is isolated from production traffic.
- Configure GTM tags and triggers for standardized application events.
- Implement real event tracking in NIAGADS Main.
- Configure and verify production GA4 tracking.
- Integrate analytics into the remaining NIAGADS applications.
- Validate cross-application tracking and reporting.
- Review privacy and consent requirements before production deployment.

## Deployment Notes

The GTM configuration has been validated using Preview mode.

Development tracking is currently restricted to `localhost`, and production tracking for the new NIAGADS applications has not yet been configured.

GTM changes should be reviewed and tested before publishing.

Do not enable production analytics until event configuration, property routing, and privacy requirements have been verified.
