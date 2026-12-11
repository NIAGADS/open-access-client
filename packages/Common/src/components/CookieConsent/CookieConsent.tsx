"use client";

import "vanilla-cookieconsent/dist/cookieconsent.css";

import React, { useEffect, useRef, useState } from "react";

import { GoogleTagManager } from "@next/third-parties/google";
import { acceptedCategory } from "vanilla-cookieconsent";
import { runCookieConsent } from "./cookie-consent-config";

export const CookieConsent = ({ gtmId }: { gtmId: string | undefined }) => {
    const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
    const analyticsStarted = useRef(false);

    useEffect(() => {
        let active = true;

        const updateAnalytics = (enabled: boolean) => {
            if (!active) return;

            if (!enabled && analyticsStarted.current) {
                window.location.reload();
                return;
            }

            if (enabled && gtmId) {
                analyticsStarted.current = true;
            }

            setAnalyticsEnabled(enabled);
        };

        const handleConsentUpdate = () => {
            updateAnalytics(acceptedCategory("analytics"));
        };

        window.addEventListener("cc:onConsent", handleConsentUpdate);
        window.addEventListener("cc:onChange", handleConsentUpdate);

        void runCookieConsent().then(handleConsentUpdate);

        return () => {
            active = false;
            window.removeEventListener("cc:onConsent", handleConsentUpdate);
            window.removeEventListener("cc:onChange", handleConsentUpdate);
        };
    }, [gtmId]);

    return analyticsEnabled && gtmId ? <GoogleTagManager gtmId={gtmId} /> : null;
};
