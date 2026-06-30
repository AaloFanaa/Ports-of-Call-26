export type Schwierigkeit = 'LEICHT' | 'MITTEL' | 'SCHWER';
export type AuftragStatus = 'VERFUEGBAR' | 'ANGENOMMEN' | 'ABGESCHLOSSEN' | 'ABGELAUFEN' | 'ABGEBROCHEN';

export interface BenoetigtesGutDto {
    gutName: string;
    menge: number;
}

export interface AuftragDto {
    id: number;
    beschreibung: string;
    zielHafenId: number;
    zielHafenName: string;
    benoetigteGueter: BenoetigtesGutDto[];
    schwierigkeit: Schwierigkeit;
    status: AuftragStatus;
    belohnung: number;
    strafe: number;
    gesamtGewicht: number;
    aktualisierungen: number;
    kannAktualisieren: boolean;
    mussAnnehmen: boolean;
}

export interface AuftragSlotDto {
    id: number;
    sessionId: string;
    reedereiNummer: number;
    schwierigkeit: Schwierigkeit;
    aktualisierungen: number;
    aktuellerAuftragId: number | null;
    auftrag: AuftragDto | null;
}

export interface FrachtboerseZustandDto {
    sessionId: string;
    reedereiNummer: number;
    slots: AuftragSlotDto[];
}
