import { Database, Dna, Upload } from "lucide-react";

import styles from "./hero-quick-links.module.css";
import { URLS } from "@/data/url_ref";

export const HeroQuickLinks = () => {
    return (
        <div className={styles["hero-quick-links"]}>
            <a
                href={URLS.DSS_DATASETS}
                target="_blank"
                rel="noopener noreferrer"
                className={styles["hero-quick-link"]}
            >
                <span className={styles["hero-quick-link-icon"]} aria-hidden="true">
                    <Database />
                </span>
                <span className={styles["hero-quick-link-title"]}>Browse Datasets</span>
                <span className={styles["hero-quick-link-arrow"]}>→</span>
            </a>
            <a
                href={URLS.DATA_SUBMISSION}
                target="_blank"
                rel="noopener noreferrer"
                className={styles["hero-quick-link"]}
            >
                <span className={styles["hero-quick-link-icon"]} aria-hidden="true">
                    <Upload />
                </span>
                <span className={styles["hero-quick-link-title"]}>Submit Data</span>
                <span className={styles["hero-quick-link-arrow"]}>→</span>
            </a>
            <a
                href={URLS.ADSP_DATA_PORTAL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles["hero-quick-link"]}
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
