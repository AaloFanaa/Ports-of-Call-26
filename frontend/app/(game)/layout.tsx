import '@/app/globals.css';
import type { Metadata } from 'next';
import GameGuard from '../components/lobby/GameGuard';
import Spielsteuerung from '../components/navigation/Spielteuerung';
import MinispielManager from '../components/minispiel/MinispielManager';
import BankrottBanner from '../components/navigation/BankrottBanner';

export const metadata: Metadata = {
    title: 'Ports of Call 26',
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html className='h-full antialiased overscroll-x-none'>
            <body className='h-screen flex overflow-hidden'>
                <BankrottBanner />
                <main className='flex-1 relative'>
                    <GameGuard>{children}</GameGuard>
                </main>
                <Spielsteuerung />
                <MinispielManager />
            </body>
        </html>
    );
}
