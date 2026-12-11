"use client";

import { trackEvent, ANALYTICS_EVENTS } from "@niagads/common";
import { Database, Dna, Upload } from "lucide-react";

import styles from "./hero-quick-links.module.css";

export const HeroQuickLinks = () => {
    const trackClick = (linkName: string) => {
        trackEvent(ANALYTICS_EVENTS.RESOURCE_CLICK, {
            app_name: "niagads-main",
            link_name: linkName,
            link_location: "homepage_hero",
        });
    };

    return (
        <div className={styles["hero-quick-links"]}>
            <a
                href="https://dss.niagads.org/datasets/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles["hero-quick-link"]}
                onClick={() => trackClick("browse_datasets")}
            >
                <span className={styles["hero-quick-link-icon"]} aria-hidden="true">
                    <Database />
                </span>
                <span className={styles["hero-quick-link-title"]}>Browse Datasets</span>
                <span className={styles["hero-quick-link-arrow"]}>→</span>
            </a>
            <a
                href="https://niagads.scrollhelp.site/support/data-submission"
                target="_blank"
                rel="noopener noreferrer"
                className={styles["hero-quick-link"]}
                onClick={() => trackClick("submit_data")}
            >
                <span className={styles["hero-quick-link-icon"]} aria-hidden="true">
                    <Upload />
                </span>
                <span className={styles["hero-quick-link-title"]}>Submit Data</span>
                <span className={styles["hero-quick-link-arrow"]}>→</span>
            </a>
            <a
                href="https://adsp.niagads.org/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles["hero-quick-link"]}
                onClick={() => trackClick("adsp_data")}
            >
                <span className={styles["hero-quick-link-icon"]} aria-hidden="true">
                    <Dna />
                </span>
                <span className={styles["hero-quick-link-title"]}>ADSP Data</span>
                <span className={styles["hero-quick-link-arrow"]}>→</span>
            </a>
        </div>
    );
};
