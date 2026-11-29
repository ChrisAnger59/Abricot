// This file handles the token: it must never be sent to the browser
import { cookies } from "next/headers";

/**
 * Session cookie.
 * The JWT returned by the API is stored in an httpOnly cookie (unreadable by the browser's
 * JavaScript), sent automatically to the Next server with each request (usable by the proxy and
 * the server components).
 *
 * This is the only file that knows how the cookie works: the rest of the application only uses
 * these three functions.
 */

/** Name of the cookie. Exported to be read by the proxy (proxy.ts). Free: the API never sees it. */
export const SESSION_COOKIE = "session_token";

/** Lifetime of the cookie: 7 days, like the token (exp field of the JWT). */
const SESSION_DURATION = 60 * 60 * 24 * 7; // 7 days


/**
 * Saves the token in the session cookie.
 *
 * Only call it from a Server Action (or proxy.ts): Next forbids changing cookies while a page is
 * being rendered (like "headers already sent" in PHP).
 *
 * @param token - The JWT returned by the API at sign-in or sign-up
 */
export async function createSession(token: string) {
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE, token, {

        // Unreadable by the page's JavaScript: protects against token theft (XSS)
        httpOnly: true,

        // Only sent over HTTPS, except in local development (HTTP)
        secure: process.env.NODE_ENV === "production",

        // Never sent from another site, even through a link: protects against CSRF.
        // Consequence: a user arriving from an external link has to sign in again.
        sameSite: "strict",

        // Valid on the whole site
        path: '/',

        // The cookie expires at the same time as the token (7 days)
        maxAge: SESSION_DURATION
    });
}


/**
 * Reads the token from the session cookie.
 * Can be called anywhere on the server (pages, Server Actions, apiFetch).
 *
 * @returns The token, or undefined if the user is not signed in
 */
export async function getToken() {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(SESSION_COOKIE);

    return cookie ? cookie.value : undefined;
}


/**
 * Deletes the session cookie (sign-out).
 *
 * The token technically stays valid until it expires: the API keeps no record of the sessions.
 * Deleting the cookie only stops this site from using it.
 */
export async function deleteSession() {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE);
}
