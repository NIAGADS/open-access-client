
import * as CookieConsent from "vanilla-cookieconsent";

export const runCookieConsent = (onAnalyticsChange?: (enabled: boolean) => void) => {
    return CookieConsent.run({
        mode: "opt-out",

        cookie: {
            name: "site_cookie_consent",
            domain: "",
            path: "/",
            expiresAfterDays: 182,
        },
        onConsent: () => {
            onAnalyticsChange?.(CookieConsent.acceptedCategory("analytics"));
        },

        onChange: () => {
            onAnalyticsChange?.(CookieConsent.acceptedCategory("analytics"));
        },

        categories: {
            necessary: {
                enabled: true,
                readOnly: true,
            },
            analytics: {
                enabled: true,
                autoClear: {
                    cookies: [
                        { name: /^_ga/ },
                        { name: "_gid" },
                    ],
                    reloadPage: true,
                },
            },
        },

        language: {
            default: "en",
            translations: {
                en: {
                    consentModal: {
                        title: "Cookie preferences",
                        description:
                            "We use Google Analytics to understand website traffic and how visitors use NIAGADS resources. You can opt out at any time.",
                        acceptAllBtn: "Accept",
                        acceptNecessaryBtn: "Opt out",
                        showPreferencesBtn: "Preferences",
                    },
                    preferencesModal: {
                        title: "Cookie preferences",
                        acceptAllBtn: "Accept all",
                        acceptNecessaryBtn: "Opt out",
                        savePreferencesBtn: "Save preferences",
                        closeIconLabel: "Close",
                        sections: [
                            {
                                title: "Necessary cookies",
                                description:
                                    "Essential for website functionality.",
                                linkedCategory: "necessary",
                            },
                            {
                                title: "Analytics cookies",
                                description:
                                    "Help us understand website traffic and resource usage.",
                                linkedCategory: "analytics",
                            },
                        ],
                    },
                },
            },
        },
    });
};
