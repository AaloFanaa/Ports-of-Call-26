import { getFrachtboerseApiUrl } from './api-config';

const BASE_URL = getFrachtboerseApiUrl() === '/' ? '' : getFrachtboerseApiUrl();

export async function getFrachtboerseZustand(sessionId: string, reedereiNummer: number) {
    const response = await fetch(`${BASE_URL}/api/frachtboerse/${sessionId}/${reedereiNummer}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
    });
    if (!response.ok) {
        throw new Error('Fehler beim Laden der Frachtbörse');
    }
    return await response.json();
}

export async function frachtboerseSlotAktualisieren(sessionId: string, reedereiNummer: number, schwierigkeit: string) {
    const sessionData = JSON.parse(sessionStorage.getItem('spieler-session') || '{}');
    const heimatHafen = sessionData.heimatHafen || 1;
    const response = await fetch(`${BASE_URL}/api/frachtboerse/aktualisieren`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, schwierigkeit, heimatHafen }),
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Aktualisieren');
    }
    return { success: true };
}

export async function frachtboerseAuftragAnnehmen(sessionId: string, reedereiNummer: number, auftragId: number) {
    const response = await fetch(`${BASE_URL}/api/frachtboerse/annehmen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, auftragId }),
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Annehmen');
    }
    return { success: true };
}

export async function frachtboerseAuftragAbschliessen(sessionId: string, reedereiNummer: number, auftragId: number, schiffNummer: number) {
    const response = await fetch(`${BASE_URL}/api/frachtboerse/abschliessen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, auftragId, schiffNummer }),
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Abschließen');
    }
    return { success: true };
}

export async function frachtboerseAuftragAbbrechen(sessionId: string, reedereiNummer: number, auftragId: number) {
    const response = await fetch(`${BASE_URL}/api/frachtboerse/abbrechen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, auftragId }),
    });
    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Abbrechen');
    }
    return { success: true };
}