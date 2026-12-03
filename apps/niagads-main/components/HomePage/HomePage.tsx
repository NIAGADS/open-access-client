// "use client";

import { RESOURCES, RESOURCE_GROUPS } from "@/data/resources";

import { DataAccessOptions } from "@/components/DataAccessOptions/DataAccessOptions";
// import { useState } from "react";
import { HeroQuickLinks } from "./HeroQuickLinks";
import { HeroScrollCue } from "./HeroScrollCue";
import { HeroSection } from "@niagads/ui";
import { HomePageMission } from "./HomePageMission";
import { LatestNewsTeaser } from "../News/LatestNewsTeaser";
// import { HeroSectionSearch } from "./HeroSectionSearch";
import { NewsTeaser } from "./NewsTeaser";
import { ResourceEcosystemViewer } from "@/components/ResourceEcosystemViewer/ResourceEcosystemViewer";
import styles from "./home-page.module.css";

export const HomePage = () => {
    // const [searchTerm, setSearchTerm] = useState("");

    return (
        <div className={styles["home-page-content"]}>
            <HeroSection
                title={
                    <>
                        Advancing Alzheimer&apos;s genetics
                        <br />
                        and genomics research 
                       
                    </>
                }
                subtitle={`NIAGADS is a national resource for discovering, accessing, and sharing Alzheimer's disease and related dementias genetic and genomic data, tools, and research resources. `}
                // search={<HeroSectionSearch />}
                belowSearch={<HeroQuickLinks />}
                scrollCue={<HeroScrollCue href="#ecosystem" label="Explore NIAGADS" />}
                className={styles["niagads-hero-section"]}
                classNames={{
                    grid: styles["niagads-hero-grid"],
                    content: styles["niagads-hero-content"],
                    title: styles["niagads-hero-title"],
                    subtitle: styles["niagads-hero-subtitle"],
                    search: styles["niagads-hero-search"],
                    rightPanel: styles["niagads-hero-right-panel"],
                }}
            >
                <div className={styles["home-page-hero-panel"]}>
                    <div className={styles["home-page-news-column"]}>
                        <LatestNewsTeaser groups={process.env.NEWS_GROUPS || ""} />
                    </div>
                </div>
            </HeroSection>

            <div id="ecosystem" className={`${styles["home-page-section"]} ${styles["ecosystem-section"]}`}>
                <div className={styles["data-access-layout"]}>
                    <DataAccessOptions />
                    <div id="open-access-resources" className={styles["open-access-resources"]}>
                        <ResourceEcosystemViewer
                            title="Open Access Ecosystem"
                            resources={RESOURCES}
                            resourceGroups={RESOURCE_GROUPS}
                        />
                    </div>
                </div>
            </div>
            <HomePageMission />
        </div>
    );
};
