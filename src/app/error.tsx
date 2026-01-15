'use client';

export default function ErrorPage({
    error,
    reset
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <main className="space-y-4 rounded-2xl border border-panel-border bg-panel/20 p-4">
            <h1 className="text-lg font-semibold">Something went wrong</h1>
            <p className="text-sm text-white/70">
                An unexpected error occurred while rendering the page.
            </p>
            <div className="rounded-xl border border-panel-border bg-bg-soft/20 p-3 text-xs text-white/70">
                {error.message}
            </div>
            <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-panel-border bg-white/10 px-4 py-2 text-sm font-medium hover:bg-white/15"
            >
                Try again
            </button>
        </main>
    );
}
