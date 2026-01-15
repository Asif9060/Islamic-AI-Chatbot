'use client';

import type { UiChatMessage } from './types';

function formatTime(ts: number): string {
    return new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(ts));
}

export default function ChatMessageBubble({
    message
}: {
    message: UiChatMessage;
}) {
    const isUser = message.role === 'user';
    const kind = message.kind ?? 'normal';

    const badge =
        kind === 'error' ? 'Error' : kind === 'refusal' ? 'Refused' : undefined;

    return (
        <div className={isUser ? 'flex justify-end' : 'flex justify-start'}>
            <div
                className={
                    'max-w-[92%] rounded-2xl border px-4 py-3 text-sm leading-relaxed sm:max-w-[80%] ' +
                    (isUser
                        ? 'border-panel-border bg-panel text-white'
                        : kind === 'error'
                            ? 'border-rose-400/30 bg-bg-soft text-white/90'
                            : kind === 'refusal'
                                ? 'border-amber-300/30 bg-bg-soft text-white/90'
                                : 'border-panel-border bg-bg-soft text-white/90')
                }
            >
                {badge ? (
                    <div className="mb-2 inline-flex rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-white/70">
                        {badge}
                    </div>
                ) : null}
                <div className="whitespace-pre-wrap">{message.content}</div>
                <div className="mt-2 text-[10px] text-white/45">
                    {formatTime(message.createdAt)}
                </div>
            </div>
        </div>
    );
}

