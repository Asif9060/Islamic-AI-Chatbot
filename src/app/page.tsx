import Chat from '@/components/Chat';

export default function Page() {
    return (
        <main className="space-y-4">
            <header className="space-y-1">
                <h1 className="text-xl font-semibold tracking-tight">Islamic AI Chatbot</h1>
                <p className="text-sm text-white/70">
                    Answers are restricted to Islam-related guidance. If a question is outside
                    that scope, the assistant will refuse and suggest how to reframe.
                </p>
            </header>

            <Chat />

            <footer className="text-xs text-white/60">
                This assistant provides informational Islamic content only. For religious
                rulings, consult a qualified scholar.
            </footer>
        </main>
    );
}

