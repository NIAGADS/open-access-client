import * as CookieConsent from "vanilla-cookieconsent";

export const runCookieConsent = () => {
    return CookieConsent.run({
        mode: "opt-out",

        cookie: {
            name: "site_cookie_consent",
            domain: "",
            path: "/",
            expiresAfterDays: 182,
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
                        acceptAllBtn: "Allow analytics",
                        acceptNecessaryBtn: "Decline analytics",
                        showPreferencesBtn: "Preferences",
                    },
                    preferencesModal: {
                        title: "Cookie preferences",
                        acceptAllBtn: "Allow analytics",
                        acceptNecessaryBtn: "Decline analytics",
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
