'use client';

import { useMemo, useState } from 'react';
import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';
import WebSearchToggle from './WebSearchToggle';
import SourcePanel from './SourcePanel';
import type { UiChatMessage, UiSource } from './types';
import type { ChatApiRequest, ChatApiResponse } from '@/lib/api/chat-contract';

function makeId(): string {
    return globalThis.crypto?.randomUUID?.() ?? `msg_${Date.now()}_${Math.random()}`;
}

function now(): number {
    return Date.now();
}

export default function ChatContainer() {
    const [webSearchEnabled, setWebSearchEnabled] = useState(false);
    const [loading, setLoading] = useState(false);
    const [sources, setSources] = useState<UiSource[]>([]);
    const [messages, setMessages] = useState<UiChatMessage[]>([
        {
            id: makeId(),
            role: 'assistant',
            createdAt: now(),
            content:
                'Assalamu alaikum. Ask me an Islam-related question (Qur’an, Sunnah, worship, manners, basic fiqh).'
        }
    ]);

    const headerRight = useMemo(() => {
        return (
            <div className="flex items-center gap-2">
                {webSearchEnabled ? (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-[10px] font-semibold text-emerald-200">
                        Web Search Enabled
                    </span>
                ) : null}
                <WebSearchToggle
                    enabled={webSearchEnabled}
                    onChange={(next) => {
                        setWebSearchEnabled(next);
                        setSources([]);
                    }}
                    disabled={loading}
                />
            </div>
        );
    }, [webSearchEnabled, loading]);

    async function sendToApi(userText: string): Promise<void> {
        const reqBody: ChatApiRequest = {
            message: userText,
            webEnabled: webSearchEnabled,
            language: 'en'
        };

        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(reqBody)
        });

        let json: ChatApiResponse;
        try {
            json = (await res.json()) as ChatApiResponse;
        } catch {
            throw new Error('Server returned a non-JSON response.');
        }

        if (!res.ok && json.status !== 'error') {
            throw new Error('Request failed.');
        }

        if (json.status === 'ok') {
            setMessages((prev) => [
                ...prev,
                {
                    id: makeId(),
                    role: 'assistant',
                    createdAt: now(),
                    content: json.answer,
                    kind: 'normal'
                }
            ]);
            setSources(json.sources ?? []);
            return;
        }

        if (json.status === 'refused') {
            setMessages((prev) => [
                ...prev,
                {
                    id: makeId(),
                    role: 'assistant',
                    createdAt: now(),
                    content: json.answer,
                    kind: 'refusal'
                }
            ]);
            setSources([]);
            return;
        }

        // error
        setMessages((prev) => [
            ...prev,
            {
                id: makeId(),
                role: 'assistant',
                createdAt: now(),
                content: json.answer,
                kind: 'error'
            }
        ]);
        setSources([]);
    }

    async function handleSend(text: string) {
        if (loading) return;

        setSources([]);
        setMessages((prev) => [
            ...prev,
            { id: makeId(), role: 'user', createdAt: now(), content: text, kind: 'normal' }
        ]);

        setLoading(true);
        try {
            await sendToApi(text);
        } catch (e) {
            const msg = e instanceof Error ? e.message : 'Unknown error.';
            setMessages((prev) => [
                ...prev,
                {
                    id: makeId(),
                    role: 'assistant',
                    createdAt: now(),
                    content: msg,
                    kind: 'error'
                }
            ]);
            setSources([]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="rounded-2xl border border-panel-border bg-panel/20">
            <ChatHeader title="Chat" right={headerRight} />
            <ChatMessages messages={messages} typing={loading} />

            <div className="space-y-3 border-t border-panel-border p-4">
                <SourcePanel sources={sources} />
                <ChatInput disabled={loading} onSend={handleSend} />
            </div>
        </section>
    );
}

