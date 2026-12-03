import { ArrowRight, Mail } from "lucide-react";
import styles from "./subscribe-card.module.css";

export const SubscribeCard = () => {
    return (
        <section
            className={styles["subscribe-card"]}
            aria-labelledby="niagads-subscribe-heading"
        >
            <div className={styles["subscribe-card-header"]}>
                <div className={styles["subscribe-card-icon"]}>
                    <Mail aria-hidden="true" size={22} />
                </div>

                <h2
                    id="niagads-subscribe-heading"
                    className={styles["subscribe-card-heading"]}
                >
                    Stay connected.
                </h2>
            </div>
               <p className={styles["subscribe-card-description"]}>
                    Get NIAGADS news and updates.
                </p>
           

            <a
                href="https://eepurl.com/iA04J-"
                target="_blank"
                rel="noopener noreferrer"
                className={styles["subscribe-button"]}
            >
                <span>Subscribe</span>
                <ArrowRight aria-hidden="true" size={18} />
            </a>
        </section>
    );
};