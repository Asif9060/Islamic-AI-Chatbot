'use client';

import { useMemo, useState } from 'react';
import type { UiSource } from './types';

export default function SourcePanel({
    sources
}: {
    sources: UiSource[];
}) {
    const [open, setOpen] = useState(false);

    const count = sources.length;
    const summary = useMemo(() => {
        if (count === 0) return 'No sources yet';
        return `${count} source${count === 1 ? '' : 's'}`;
    }, [count]);

    return (
        <div className="rounded-xl border border-panel-border bg-bg-soft/20">
            <button
                type="button"
                className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
            >
                <div>
                    <div className="text-xs font-semibold text-white/80">Sources</div>
                    <div className="text-[11px] text-white/55">{summary}</div>
                </div>
                <div className="text-xs text-white/60">{open ? 'Hide' : 'Show'}</div>
            </button>

            {open ? (
                <div className="border-t border-panel-border px-3 py-2">
                    {count === 0 ? (
                        <div className="text-xs text-white/60">
                            Sources will appear here when web search is used.
                        </div>
                    ) : (
                        <ul className="list-disc space-y-1 pl-5 text-xs text-white/70">
                            {sources.map((s) => (
                                <li key={s.url}>
                                    <a
                                        className="underline decoration-white/30 hover:decoration-white/70"
                                        href={s.url}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {s.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ) : null}
        </div>
    );
}
