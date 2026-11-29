import { Suspense } from "react";
import AccountInfo from "@/components/Organisms/AccountInfo";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mon compte" };

/** Account page: the form to update the profile and the password */
function AccountPage() {
    return (
        <section className="bg-surface rounded-card border border-border p-6 md:p-16">
            <Suspense fallback={<p>Chargement...</p>}>
                <AccountInfo />
            </Suspense>
        </section>
    );
}

export default AccountPage;