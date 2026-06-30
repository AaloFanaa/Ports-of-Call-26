import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import '@/app/globals.css';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

export const metadata: Metadata = {
    title: 'Ports of Call 26',
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html className={`${geistSans.variable} ${geistMono.variable} h-full antialiased overscroll-x-none`}>
            <body className='min-h-full flex flex-col'>
                {' '}
                <div className='relative min-h-screen overflow-hidden'>
                    <div className='fixed inset-0 -z-10'>
                        <div className='lobby-backdrop absolute inset-0' />
                    </div>

                    <div className='fixed inset-0 -z-10 bg-gradient-to-br from-transparent via-transparent to-black/40 pointer-events-none' />

                    <div className='relative z-10 flex items-center justify-center min-h-screen p-4'>{children}</div>
                </div>
            </body>
        </html>
    );
}
