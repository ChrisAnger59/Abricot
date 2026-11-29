import Link from 'next/link';
import Logo from '@/components/Atoms/Logo';

/**
 * Footer of the signed-in pages: logo (back to the dashboard) and year.
 * Not a <nav>: it holds no navigation, only the logo link already present in the header.
 */
function Footer() {
    return (
        <footer className="bg-surface shadow-header p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 md:px-6">
                <Link href="/dashboard" className="flex min-h-11 items-center"><Logo color="black"/></Link>

                <p>Abricot 2026</p>
            </div>
        </footer>
    );
}

export default Footer;
