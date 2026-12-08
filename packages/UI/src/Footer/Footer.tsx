import React from "react";
import styles from "./footer.module.css";


type FooterLink =
    | {
          display: string;
          url: string;
          external?: boolean;
          onClick?: never;
      }
    | {
          display: string;
          onClick: () => void;
          url?: never;
          external?: never;
      };

interface FooterProps {
    siteName: string;
    links: FooterLink[];
}

export const Footer = ({ siteName, links }: FooterProps) => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles["footer"]}>
            <div className={styles["footer-container"]}>
                <div className={styles["footer-left"]}>
                    <div className={styles["footer-logo"]}>
                        <span className={styles["footer-logo-text"]}>{siteName}</span>
                    </div>
                    <p className={styles["footer-copyright"]}>© {currentYear} NIAGADS. All rights reserved.</p>
                </div>
                <div className={styles["footer-right"]}>
                    <nav className={styles["footer-nav"]}>
                        {links.map((link, i) =>
                            link.onClick ? (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={link.onClick}
                                    className={styles["footer-link"]}
                                >
                                    {link.display}
                                </button>
                            ) : (
                                <a
                                    key={i}
                                    href={link.url}
                                    target={link.external ? "_blank" : undefined}
                                    rel={link.external ? "noopener noreferrer" : undefined}
                                    className={styles["footer-link"]}
                                >
                                    {link.display}
                                </a>
                            )
                        )}
                    </nav>
                </div>
            </div>
        </footer>
    );
};
