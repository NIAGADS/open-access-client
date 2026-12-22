import Image from "next/image";
import Link from "next/link";
import { SubscribeCard } from "./SubscribeCard";
import styles from "./home-page-mission.module.css";
import { ArrowRight } from "lucide-react";
import { URLS } from "@/data/url_ref";

const partners = [
    {
        name: "National Institute on Aging",
        href: URLS.NIA,
    },
    {
        name: "University of Pennsylvania",
        logo: "/partners/penn.svg",
        href: URLS.PENN_MEDICINE,
    },
    {
        name: "Alzheimer's Disease Sequencing Project",
        logo: "/partners/adsp.svg",
        href: URLS.ADSP,
    },
    {
        name: "Alzheimer's Disease Genetics Consortium",
        logo: "/partners/adgc.svg",
        href: URLS.ADGC,
    },
    {
        name: "AD Knowledge Portal",
        logo: "/partners/ad-knowledge-portal.svg",
        href: URLS.AD_KNOWLEDGE_PORTAL,
    },
    {
        name: "National Alzheimer's Coordinating Center",
        logo: "/partners/NACC.png",
        href: URLS.NACC,
    },
    {
        name: "National Centralized Repository for Alzheimer's Disease",
        logo: "/partners/ncrad.png",
        href: URLS.NCRAD,
    },
    {
        name: "NIA-AD Family Based Study",
        logo: "/partners/ALZFBS.png",
        href: URLS.ALZHEIMERS_FAMILY_STUDY,
    },
];

export const HomePageMission = () => {
    return (
        <div className={styles["home-page-mission"]}>
            <section className={styles["about-section"]} aria-labelledby="niagads-about-heading">
                <div className="content-section-centered">
                    <div className={styles["mission-layout"]}>
                        <div className={styles["about-content"]}>
                            <div className={`${styles.eyebrow} text-sm font-bold`}>
                                <span>Our Mission</span>
                            </div>

                            <h2 id="niagads-about-heading" className={styles["about-heading"]}>
                                Preserving data. Enabling discovery.
                            </h2>

                            <p className="text-lg">
                                Supported by the National Institute on Aging, NIAGADS works with researchers and
                                research consortia to ensure that valuable genetic and genomic data are preserved,
                                accessible, and reusable. By supporting long-term data stewardship and reuse, NIAGADS
                                helps maximize the value of research investments and enable future discoveries.
                            </p>

                            <Link className={styles["about-link"]} href="/about">
                                Learn more about NIAGADS
                                <ArrowRight size={16} aria-hidden="true" />
                            </Link>
                        </div>

                        <div className={styles["subscribe-card"]}>
                            <SubscribeCard />
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles["partners-section"]} aria-labelledby="niagads-partners-heading">
                <div className={`${styles["partners-content"]} content-section-centered`}>
                    <div className={styles["about-content"]}>
                        <h2 id="niagads-partners-heading" className={`${styles.eyebrow} text-sm font-bold`}>
                            <span>Research Partners &amp; Community Resources</span>
                        </h2>
                        <p className={`${styles["partner-description"]} text-lg`}>
                            NIAGADS is a collaboration among the following organizations, which may also provide funding
                            and/or governance:
                        </p>
                    </div>

                    <div className={styles["partner-scroll"]}>
                        <div
                            className={styles["partner-row"]}
                            role="list"
                            aria-label="NIAGADS research partners and community resources"
                        >
                            {partners.map((partner) => (
                                <div key={partner.name} className={styles["partner-logo"]} role="listitem">
                                    <a
                                        href={partner.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles["partner-link"]}
                                    >
                                        {partner.logo ? (
                                            <Image src={partner.logo} alt={partner.name} width={180} height={70} />
                                        ) : (
                                            <span className={styles["partner-text-link"]}>
                                                National Institute
                                                <br />
                                                on Aging
                                            </span>
                                        )}
                                    </a>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
