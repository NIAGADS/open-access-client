import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { NotFound } from "@niagads/common";

import "@niagads/common/assets/styles/not-found.css";

export default function NotFoundPage() {
    return (
        <NotFound
            homeLink={
                <Link href="/" className="no-underline">
                    <ArrowLeft size={18} aria-hidden="true" />
                    Return to Homepage
                </Link>
            }
            contactLink={
                <Link href="/contact-us">
                    Contact NIAGADS
                    <ArrowRight size={16} aria-hidden="true" />
                </Link>
            }
        />
    );
}
