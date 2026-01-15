'use client';

import { useMemo, useState } from 'react';
import { safeTrim } from '@/lib/shared/text';

export default function ChatInput({
    disabled,
    onSend
}: {
    disabled: boolean;
    onSend: (text: string) => void;
}) {
    const [value, setValue] = useState('');

    const canSend = useMemo(() => {
        return safeTrim(value).length > 0 && !disabled;
    }, [value, disabled]);

    function sendNow() {
        const text = safeTrim(value);
        if (!text || disabled) return;
        setValue('');
        onSend(text);
    }

    return (
        <div className="flex gap-2 p-4">
            <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendNow();
                    }
                }}
                placeholder="Ask an Islam-related question…"
                className="h-12 min-h-12 flex-1 resize-none rounded-xl border border-panel-border bg-bg-soft/40 px-3 py-2 text-sm outline-none placeholder:text-white/40 focus:border-white/25 disabled:opacity-60"
                disabled={disabled}
            />
            <button
                type="button"
                onClick={sendNow}
                disabled={!canSend}
                className="h-12 rounded-xl border border-panel-border bg-white/10 px-4 text-sm font-medium hover:bg-white/15 disabled:opacity-50"
            >
                {disabled ? 'Sending…' : 'Send'}
            </button>
        </div>
    );
}
