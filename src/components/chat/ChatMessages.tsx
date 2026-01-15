'use client';

import { useEffect, useRef } from 'react';
import ChatMessageBubble from './ChatMessageBubble';
import type { UiChatMessage } from './types';

function TypingIndicator() {
    return (
        <div className="flex justify-start">
            <div className="rounded-2xl border border-panel-border bg-bg-soft px-4 py-3 text-sm text-white/70">
                <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/50" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/50 [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/50 [animation-delay:300ms]" />
                </span>
                <span className="ml-3 text-xs">Typing…</span>
            </div>
        </div>
    );
}

export default function ChatMessages({
    messages,
    typing
}: {
    messages: UiChatMessage[];
    typing: boolean;
}) {
    const listRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const el = listRef.current;
        if (!el) return;
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }, [messages.length, typing]);

    return (
        <div
            ref={listRef}
            className="h-[55vh] space-y-3 overflow-y-auto bg-bg-soft/20 p-4"
        >
            {messages.map((m) => (
                <ChatMessageBubble key={m.id} message={m} />
            ))}
            {typing ? <TypingIndicator /> : null}
        </div>
    );
}
