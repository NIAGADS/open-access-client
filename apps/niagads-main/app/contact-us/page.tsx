import type { Metadata } from "next";
import { ContactPage } from "@/components/ContactPage/ContactPage";
import { URLS } from "@/data/url_ref";

export const metadata: Metadata = {
    title: "Contact Us | NIAGADS",
    description: "Contact NIAGADS for general inquiries, technical support, and data access assistance.",
};

export default function Page() {
    return (
        <main>
            <div className="content-section content-section-centered">
                <ContactPage helpHoursUrl={URLS.HELP_HOURS} />
            </div>
        </main>
    );
}
