# @niagads/common

Shared components, utilities, and styling resources
for NIAGADS applications.

## Shared Components

### NotFound (404 Page)

Provides a consistent 404 page across NIAGADS applications.

Each Next.js application defines its own `app/not-found.tsx`
route using the shared component and stylesheet.

#### Example

```tsx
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
```

#### Properties

- `homeLink` — Required homepage navigation link.
- `contactLink` — Optional contact navigation link.

Applications control their own navigation destinations and icons.
The shared component handles content, layout, and styling.

The stylesheet relies on variables defined in the shared `theme.css`.

## Additional Documentation

- [Analytics Integration](./ANALYTICS.md)