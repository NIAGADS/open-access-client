import React, { type ReactNode } from "react";

interface NotFoundProps {
    homeLink: ReactNode;
    contactLink?: ReactNode;
}

export const NotFound = ({ homeLink, contactLink }: NotFoundProps) => {
    return (
        <section className="niagads-not-found">
            <span className="error-code" aria-hidden="true">
                404
            </span>

            <h1>Page not found</h1>

            <p className="text-lg">
                The page you are looking for may have been moved, removed, or is no longer available.
            </p>

            <div className="actions">
                <div className="home-link">{homeLink}</div>

                {contactLink && <div className="contact-link">{contactLink}</div>}
            </div>
        </section>
    );
};
