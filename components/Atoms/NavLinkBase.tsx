import Link from "next/link";

interface NavLinkBaseProps {
    href: string;
    children: React.ReactNode;
    isActive: boolean;
}

/**
 * Navigation link display, active or not
 * Without hook: can also be waiting content (Suspense) as the current page is not known
 */
export default function NavLinkBase({ href, children, isActive }: NavLinkBaseProps) {
    return (
        <Link 
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-btn px-3 py-3 text-sm md:flex-none md:gap-3 md:px-5 lg:px-12 lg:py-4 ${isActive ? "bg-dark text-white" : "text-primary-text"}`}
        >
            {children}
        </Link>
    );
}