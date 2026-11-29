"use client";

interface MainErrorProps {
    // Fetches and renders the failed part again
    retry: () => void;
}

/**
 * Fallback of the signed-in pages for an unexpected error (expected errors are displayed by the
 * components themselves). Next.js requires an error boundary to be a client component. The header
 * and the footer stay displayed, and no technical detail is shown to the user.
 */
export default function MainError({ retry }: MainErrorProps) {
    return (
        <div role="alert" className="flex flex-col items-start gap-4">
            <h1 className="font-heading text-2xl font-semibold text-text">Une erreur est survenue</h1>
            <p className="text-text-muted">La page n&apos;a pas pu être affichée. Réessayez dans un instant.</p>
            <button type="button" onClick={() => retry()} className="min-h-11 rounded-btn bg-dark px-6 text-sm text-white">
                Réessayer
            </button>
        </div>
    );
}
