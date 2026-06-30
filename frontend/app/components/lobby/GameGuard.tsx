'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const STORAGE_KEY = 'spieler-session';

export default function GameGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [session, setSession] = useState(false);

    useEffect(() => {
        const sessionStore = sessionStorage.getItem(STORAGE_KEY);
        if (!sessionStore) {
            router.replace('/lobby');
        } else {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setSession(true);
        }
    }, [router]);

    if (!session) return null;

    return <>{children}</>;
}
