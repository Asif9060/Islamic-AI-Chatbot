'use client';

export default function WebSearchToggle({
    enabled,
    onChange,
    disabled
}: {
    enabled: boolean;
    onChange: (next: boolean) => void;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={() => onChange(!enabled)}
            disabled={disabled}
            className={
                'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition ' +
                (enabled
                    ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
                    : 'border-panel-border bg-white/5 text-white/70') +
                (disabled ? ' opacity-60' : ' hover:bg-white/10')
            }
            aria-pressed={enabled}
        >
            <span
                className={
                    'inline-block h-2.5 w-2.5 rounded-full ' +
                    (enabled ? 'bg-emerald-300' : 'bg-white/30')
                }
            />
            <span className="font-medium">Web Search</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] tracking-wide">
                {enabled ? 'ON' : 'OFF'}
            </span>
        </button>
    );
}
