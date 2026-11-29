import Link from "next/link";
import { Suspense } from "react";
import Logo from "@/components/Atoms/Logo"
import NavLink from '@/components/Atoms/NavLink';
import NavLinkBase from "@/components/Atoms/NavLinkBase";
import DashboardIcon  from '@/components/Atoms/DashboardIcon';
import ProjectIcon from '@/components/Atoms/ProjectsIcon';
import UserAvatar from "@/components/Molecules/UserAvatar";

/**
 * Header of the signed-in pages: logo, main navigation and link to the account.
 *
 * Responsive without JavaScript: under 768 px, the logo and the avatar share the first line and
 * the two navigation links take the whole second line (`order-last` + `w-full`). The order of
 * the keyboard stays logo, navigation, account. A "burger" menu would need script and focus
 * management for only two links.
 */
function Header() {
    return(
        <header className="bg-surface shadow-header px-4 py-3 md:p-8">
            <nav aria-label="Navigation principale" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 lg:px-16">
                <Link href="/dashboard" className="flex min-h-11 items-center"><Logo /></Link>

                <div className="order-last flex w-full gap-2 md:order-none md:w-auto lg:gap-8">
                    <Suspense 
                        fallback={
                            <NavLinkBase href="/dashboard" isActive={false}>
                                <DashboardIcon className="size-6" />
                                Tableau de bord
                            </NavLinkBase>
                        }
                    >
                        <NavLink href="/dashboard">
                            <DashboardIcon className="size-6" />
                            Tableau de bord
                        </NavLink>
                    </Suspense>

                    <Suspense
                        fallback={
                            <NavLinkBase href="/projects" isActive={false}>
                                <ProjectIcon className="size-6" />
                                Projets
                            </NavLinkBase>
                        }
                    >
                        <NavLink href="/projects">
                            <ProjectIcon className="size-6" />
                            Projets
                        </NavLink>
                    </Suspense>
                </div>

                <Suspense fallback={
                    <div className="size-16 rounded-full bg-primary-light" />
                }>
                    <UserAvatar />
                </Suspense>
            </nav>
        </header>
    );
}

export default Header;