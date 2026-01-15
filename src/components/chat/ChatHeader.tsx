'use client';

export default function ChatHeader({
    title,
    right
}: {
    title: string;
    right?: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-3 border-b border-panel-border px-4 py-3">
            <div className="text-sm font-semibold tracking-tight">{title}</div>
            <div className="flex items-center gap-2">{right}</div>
        </div>
    );
}
