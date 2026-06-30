export enum RisikoStufe {
    GERING = 'GERING',
    MITTEL = 'MITTEL',
    HOCH = 'HOCH',
    SEHR_HOCH = 'SEHR_HOCH',
}

export enum SchmuggelStatus {
    ANGEBOTEN = 'ANGEBOTEN',
    ANGENOMMEN = 'ANGENOMMEN',
    GELIEFERT = 'GELIEFERT',
    ABGELAUFEN = 'ABGELAUFEN',
    ABGEFANGEN = 'ABGEFANGEN',
    ABGELEHNT = 'ABGELEHNT',
}

export interface SchmuggelAuftrag {
    id: number;
    sessionId: string;
    reedereiNummer: number;
    schiffNummer: number | null;
    vonHafenId: number;
    zielHafenId: number;
    warenMengeKg: number;
    risikoStufe: RisikoStufe;
    belohnung: number;
    erstellungsTag: number;
    annahmeTag: number | null;
    frist: number | null;
    status: SchmuggelStatus;
}

export interface SchmuggelAngebotEvent {
    schiffNummer: number;
    vonHafenId: number;
    angebote: SchmuggelAuftrag[];
    maxReached?: boolean;
}
