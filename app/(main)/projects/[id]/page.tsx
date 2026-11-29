import ProjectDetails from '@/components/Organisms/ProjectDetails';
import type { SearchParams } from '@/lib/utils';
import type { Metadata } from 'next';

// A fixed title: using the name of the project would need one more API call
export const metadata: Metadata = { title: 'Projet' };

/**
 * Project page. `params` and `searchParams` are passed down without being awaited:
 * ProjectDetails awaits them, under the loading.tsx boundary.
 */
export default function ProjectPage({ params, searchParams }: {
    params: Promise<{ id: string }>;
    searchParams: Promise<SearchParams>;
}) {

    return (
        <ProjectDetails params={params} searchParams={searchParams} />
    );
}
