import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import styles from "./not-found.module.css";

export default function NotFound() {
    return (
        <section className={`${styles["not-found"]} content-section-centered`}>
            <span className={styles["error-code"]} aria-hidden="true">
                404
            </span>

            <h1>Page not found</h1>

            <p className="text-lg">
                The page you are looking for may have been moved,
                removed, or is no longer available.
            </p>

            <div className={styles["actions"]}>
                <Link href="/" className={`${styles["home-link"]} no-underline`}>
                    <ArrowLeft size={18} aria-hidden="true" />
                    Return to Homepage
                </Link>

                <Link href="/contact-us" className={styles["contact-link"]}>
                    Contact NIAGADS
                    <ArrowRight size={16} aria-hidden="true" />
                </Link>
            </div>
        </section>
    );
}