// This file handles the token: it must never be sent to the browser
import "server-only";

import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";
import { ApiError } from "@/types/api";
import type { ApiResponse } from "@/types/api";

/**
 * Calls a protected route of the API, adding the session token automatically.
 *
 * - Without options: sends a GET request (default method of fetch)
 * - With options: passes on the method and the body (PUT, POST, etc.)
 * - Redirects to "/login" if the API rejects the token (401)
 *
 * Every authenticated request must go through this function.
 * Exceptions: sign-in and sign-up, which have no token.
 *
 * @param path - Path of the route, starting with '/' (e.g. "/auth/profile")
 * @param options - fetch options (method, body...), optional
 * @returns The answer of the API, typed with T (shape of data in case of success)
 *
 * @example
 * const result = await apiFetch<ProfileData>("/auth/profile");
 *
 * @example
 * const result = await apiFetch<ProfileData>("/auth/profile", { method: "PUT", body: JSON.stringify({ email, name }) });
 */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {

    const token = await getToken();

    // Declared before the try to stay reachable after it
    let response: Response;

    try {
        response = await fetch(`${process.env.API_URL}${path}`, {
            ...options,

            // Placed after "...options" so that the token is not overwritten
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            }
        });
    } catch {

        // fetch only fails if the API does not answer (server stopped).
        // The answer has the shape of ApiError (types/api.ts): the caller only has to test "success"
        return {
            success: false,
            message: "Impossible de contacter le serveur",
            error: "NETWORK_ERROR"
        };
    }

    const result: ApiResponse<T> = await response.json();

    // Expired or forged token: only the API can check it.
    // Only a 401 due to the token (missing, expired, forged) signs the user out. Another 401
    // (e.g. wrong current password) is returned to the caller.
    // Cookies are read-only while a page is rendered, so it cannot be deleted here: the
    // "session=expired" parameter asks the proxy (proxy.ts) to do it.
    // Outside the try: redirect throws a special error that the catch would intercept.
    if (response.status === 401 && !result.success && result.error === 'Authentication failed') {
        redirect("/login?session=expired");
    }

    return result;
}


/**
 * Turns the validation errors of the API into an object indexed by field name.
 *
 * The API sends an array: [{ field: "email", message: "..." }, ...]
 * The form needs an object: { email: "..." }
 *
 * @param error - The failed answer of the API
 * @returns The errors by field, or an empty object if there is none
 */
export function getFieldErrors(error: ApiError): Record<string, string> {
    const fieldErrors: Record<string, string> = {};

    if (error.data) {
        for (const item of error.data.errors) {
            fieldErrors[item.field] = item.message;
        }
    }

    return fieldErrors;
}
