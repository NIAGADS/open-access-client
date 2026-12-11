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

            setAnalyticsEnabled(acceptedCategory("analytics"));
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
