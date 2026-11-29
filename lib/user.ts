// Calls apiFetch, which reads the token: must never be sent to the browser
import "server-only";

import { apiFetch } from '@/lib/api';
import { cache } from 'react';
import type { ProfileData, User } from "@/types/api";


/**
 * Gets the signed-in user.
 *
 * Wrapped in React's `cache`: if several components call it while one page is rendered, the API is
 * called only once and the next calls get the stored result. The cache only lives for one request:
 * each new page reads an up-to-date user.
 *
 * Used instead of a Context, so that the components that need the user can stay server components.
 *
 * @returns The signed-in user, or null if the API cannot provide it
 */
export const getCurrentUser = cache(async (): Promise<User | null> =>{

    // With an invalid token (401), apiFetch redirects to /login before reaching this point
    const result = await apiFetch<ProfileData>("/auth/profile");

    if (!result.success) {
        // Errors are written in the server terminal, never shown to the user. Returning null instead
        // of throwing lets each component choose its fallback without breaking the page.
        console.error("Profile unavailable:", result.message);
        return null;
    }

    return result.data.user;

});