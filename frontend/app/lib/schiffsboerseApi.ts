import { getSchiffsboerseApiUrl } from './api-config';
import type { SchiffsangebotDto } from '@/app/types/schiffsboerse';

const BASE_URL = getSchiffsboerseApiUrl() === '/' ? '' : getSchiffsboerseApiUrl();

async function readErrorMessage(response: Response): Promise<string> {
    const message = await response.text();
    return message || 'Fehler beim Ausführen der Aktion';
}

export async function getSchiffsangebote(sessionId: string, aktuellerTag: number): Promise<SchiffsangebotDto[]> {
    const response = await fetch(`${BASE_URL}/api/schiffsangebote/session/${sessionId}/${aktuellerTag}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
    });

    if (!response.ok) {
        throw new Error('Fehler beim Laden der Schiffsangebote');
    }

    return await response.json();
}

export async function kaufeSchiff(sessionId: string, reedereiNummer: number, angebotNummer: number): Promise<void> {
    const response = await fetch(`${BASE_URL}/api/schiffskauf/kaufen/${encodeURIComponent(sessionId)}/${angebotNummer}/${reedereiNummer}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
    });

    if (!response.ok) {
        throw new Error(await readErrorMessage(response));
    }
}
