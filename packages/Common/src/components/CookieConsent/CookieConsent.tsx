"use client";

import "vanilla-cookieconsent/dist/cookieconsent.css";

import React, { useEffect, useState } from "react";

import { GoogleTagManager } from "@next/third-parties/google";
import { acceptedCategory } from "vanilla-cookieconsent";
import { runCookieConsent } from "./cookie-consent-config";

export const CookieConsent = ({ gtmId }: { gtmId: string | undefined }) => {
    const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

    useEffect(() => {
        let active = true;

        const handleConsentUpdate = () => {
            if (!active) return;

            const enabled = acceptedCategory("analytics");
            const analyticsWindow = window as Window & {
                dataLayer?: Record<string, unknown>[];
            };

            analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
            // Sends consent updates for a GTM listener to stop/resume automatic GA4 tracking without reloading.
            // TODO: Configure and publish the listener described in Common/ANALYTICS.md, "Consent Updates in GTM".
            // Then verify accept → decline → accept stops and resumes GA4 network requests.
            // GTM listener configuration and end-to-end verification are still pending.
            analyticsWindow.dataLayer.push({
                event: "analytics_consent_update",
                analytics_allowed: enabled,
            });

            setAnalyticsEnabled(enabled);
        };

        window.addEventListener("cc:onConsent", handleConsentUpdate);
        window.addEventListener("cc:onChange", handleConsentUpdate);

        void runCookieConsent().then(handleConsentUpdate);

        return () => {
            active = false;
            window.removeEventListener("cc:onConsent", handleConsentUpdate);
            window.removeEventListener("cc:onChange", handleConsentUpdate);
        };
    }, []);

    return analyticsEnabled && gtmId ? <GoogleTagManager gtmId={gtmId} /> : null;
};
