import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Islamic AI Chatbot',
    description: 'Islamic-only AI assistant with optional web search.'
};

export default function RootLayout({
    children
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
            <body>
                <div className="min-h-screen bg-bg">
                    <div className="mx-auto w-full max-w-3xl px-4 py-6">{children}</div>
                </div>
            </body>
        </html>
    );
}
