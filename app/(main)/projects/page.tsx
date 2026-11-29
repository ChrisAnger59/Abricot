import { Suspense } from "react";
import ProjectList from "@/components/Organisms/ProjectList";
import CreateProjectModal from "@/components/Modales/CreateProjectModal";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mes projets" };

/** Projects page: title, creation button and the list of the user's projects */
function ProjectsPage() {
    return(
        <>
            <div className="flex flex-wrap items-start justify-between gap-4 pb-8 md:pb-16">
                <div className="flex flex-col gap-3">
                    <h1 className="font-heading text-2xl font-semibold text-text">Mes projets</h1>
                    <p className="text-lg font-normal text-black">Gérer vos projets</p>
                </div>
                <CreateProjectModal />
            </div>
            <Suspense fallback={<p>Chargement...</p>}>
                <ProjectList />
            </Suspense>
        </>
    );
}

export default ProjectsPage;