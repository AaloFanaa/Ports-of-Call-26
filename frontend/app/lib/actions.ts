'use server';

import { getServerApiUrl, getFrachtboerseApiUrl } from './api-config';

const API_URL = getServerApiUrl();
const FRACHTBOERSE_URL = getFrachtboerseApiUrl();

export interface SpielerSessionInfo {
    reedereiNummer: number;
    reedereiName: string;
    inhaberName: string;
    sessionId: string;
    heimatHafen: number;
}

interface SessionIdResponse {
    sessionId: string;
}

interface LobbyJoinResponse {
    reedereiNummer: number;
    reedereiName: string;
    inhaberName: string;
    sessionId: string;
    heimatHafen: number;
}

export async function erstelleSession() {
    const response = await fetch(`${API_URL}/api/spiel/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
        return { error: 'Session konnte nicht erstellt werden.' };
    }
    const data = (await response.json()) as SessionIdResponse;
    return { data };
}

export async function spielBeitreten(sessionId: string, formData: { reedereiName: string; inhaberName: string }) {
    const response = await fetch(`${API_URL}/api/spiel/join/${sessionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
    });
    if (!response.ok) {
        const error = await response.text();
        return { error: error || 'Spielbeitritt fehlgeschlagen.' };
    }
    const responseData = (await response.json()) as LobbyJoinResponse;
    return {
        data: {
            reedereiNummer: responseData.reedereiNummer,
            reedereiName: responseData.reedereiName,
            inhaberName: responseData.inhaberName,
            sessionId: responseData.sessionId,
            heimatHafen: responseData.heimatHafen,
        } satisfies SpielerSessionInfo,
    };
}

export async function schiffBewegen(sessionId: string, reedereiNummer: number, schiffNummer: number, zielHafenId: number) {
    const response = await fetch(`${API_URL}/api/schiffe/bewegen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            sessionId,
            reedereiNummer,
            schiffNummer,
            zielHafenId,
        }),
    });
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Nicht autorisiert. Bitte neu anmelden.');
        }
        throw new Error('Schiff konnte nicht bewegt werden');
    }
}

export async function schiffBetanken(sessionId: string, reedereiNummer: number, schiffNummer: number) {
    const response = await fetch(
        `${API_URL}/api/schiffe/betanken?sessionId=${sessionId}&reedereiNummer=${reedereiNummer}&schiffNummer=${schiffNummer}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        }
    );
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Nicht autorisiert. Bitte neu anmelden.');
        }
        const errorText = await response.text();
        throw new Error(errorText || 'Schiff konnte nicht betankt werden');
    }
}

export async function schiffReparieren(sessionId: string, reedereiNummer: number, schiffNummer: number) {
    const response = await fetch(
        `${API_URL}/api/schiffe/reparieren?sessionId=${sessionId}&reedereiNummer=${reedereiNummer}&schiffNummer=${schiffNummer}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        }
    );
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Nicht autorisiert. Bitte neu anmelden.');
        }
        const errorText = await response.text();
        throw new Error(errorText || 'Schiff konnte nicht repariert werden');
    }
}

export async function schiffVerkaufen(sessionId: string, reedereiNummer: number, schiffNummer: number) {
    const response = await fetch(`${API_URL}/api/schiffsboerse/verkaufen/${sessionId}/${reedereiNummer}/${schiffNummer}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Schiff konnte nicht verkauft werden');
    }
}

// ========== Hafen-Minispiel Actions ==========

export async function schadenMelden(sessionId: string, reedereiNummer: number, schiffNummer: number, schadenProzent: number) {
    const response = await fetch(
        `${API_URL}/api/schiffe/schaden-melden?sessionId=${sessionId}&reedereiNummer=${reedereiNummer}&schiffNummer=${schiffNummer}&schadenProzent=${schadenProzent}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        }
    );
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Nicht autorisiert. Bitte neu anmelden.');
        }
        const errorText = await response.text();
        throw new Error(errorText || 'Schaden konnte nicht gemeldet werden');
    }
}

export async function talerAbziehen(sessionId: string, reedereiNummer: number, betrag: number) {
    const response = await fetch(
        `${API_URL}/api/taler/abziehen?sessionId=${sessionId}&reedereiNummer=${reedereiNummer}&betrag=${betrag}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        }
    );
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Nicht autorisiert. Bitte neu anmelden.');
        }
        const errorText = await response.text();
        throw new Error(errorText || 'Taler konnten nicht abgezogen werden');
    }
}

// ========== Frachtbörse Actions ==========

export async function getFrachtboerseZustand(sessionId: string, reedereiNummer: number) {
    const response = await fetch(`${FRACHTBOERSE_URL}/api/frachtboerse/${sessionId}/${reedereiNummer}`, {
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
    const response = await fetch(`${FRACHTBOERSE_URL}/api/frachtboerse/aktualisieren`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, schwierigkeit }),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Aktualisieren');
    }

    return { success: true };
}

export async function frachtboerseAuftragAnnehmen(sessionId: string, reedereiNummer: number, auftragId: number) {
    const response = await fetch(`${FRACHTBOERSE_URL}/api/frachtboerse/annehmen`, {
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
    const response = await fetch(`${FRACHTBOERSE_URL}/api/frachtboerse/abschliessen`, {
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
    const response = await fetch(`${FRACHTBOERSE_URL}/api/frachtboerse/abbrechen`, {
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

// ========== Schmuggel Actions ==========

export async function pruefeSchmuggelAngebot(sessionId: string, reedereiNummer: number, schiffNummer: number, vonHafenId: number) {
    const response = await fetch(`${API_URL}/api/schmuggel/pruefen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, schiffNummer, vonHafenId }),
    });

    if (!response.ok) {
        console.error('Fehler beim Prüfen von Schmuggel-Angeboten');
        return { angebote: [], maxReached: false };
    }

    const data = await response.json();
    return { angebote: data.angebote || [], maxReached: data.maxReached || false };
}

export async function schmuggelAuftragAnnehmen(sessionId: string, reedereiNummer: number, schiffNummer: number, auftragId: number) {
    const response = await fetch(`${API_URL}/api/schmuggel/auftrag/annehmen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, schiffNummer, auftragId }),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Annehmen des Schmuggel-Auftrags');
    }

    return { success: true };
}

export async function schmuggelAuftragAblehnen(sessionId: string, reedereiNummer: number, auftragId: number) {
    const response = await fetch(`${API_URL}/api/schmuggel/auftrag/ablehnen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, auftragId }),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Ablehnen des Schmuggel-Auftrags');
    }

    return { success: true };
}

export async function getAktiveSchmuggelAuftraege(sessionId: string, reedereiNummer: number) {
    const response = await fetch(`${API_URL}/api/schmuggel/aktive/${sessionId}/${reedereiNummer}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
    });

    if (!response.ok) {
        throw new Error('Fehler beim Laden der aktiven Schmuggel-Aufträge');
    }

    return await response.json();
}

// ========== Zoll Actions ==========

export async function pruefeZollKontrolle(sessionId: string, reedereiNummer: number, schiffNummer: number, hafenId: number) {
    const response = await fetch(`${API_URL}/api/zoll/pruefen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, reedereiNummer, schiffNummer, hafenId }),
    });

    if (!response.ok) {
        console.error('Fehler beim Prüfen der Zoll-Kontrolle');
        return { kontrolleId: null, status: 'DURCHGEWUNKEN', erwischteAuftraege: [], gesamtStrafe: 0, bestechungsBetrag: 0 };
    }

    const data = await response.json();
    return data;
}

export async function zollBestechen(sessionId: string, kontrolleId: number) {
    const response = await fetch(`${API_URL}/api/zoll/bestechen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, kontrolleId }),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Bestechungsversuch');
    }

    return await response.json();
}

export async function zollStrafeAkzeptieren(sessionId: string, kontrolleId: number) {
    const response = await fetch(`${API_URL}/api/zoll/strafe-akzeptieren`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, kontrolleId }),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Fehler beim Akzeptieren der Strafe');
    }

    return await response.json();
}
