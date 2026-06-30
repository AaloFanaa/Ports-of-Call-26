import { SchmuggelAuftrag } from './schmuggel';

export enum ZollStatus {
    DURCHGEWUNKEN = 'DURCHGEWUNKEN',
    ERWISCHT = 'ERWISCHT',
    BESTOCHEN = 'BESTOCHEN',
    ABGEFANGEN = 'ABGEFANGEN'
}

export interface ZollKontrolle {
    kontrolleId: number | null;
    status: ZollStatus;
    erwischteAuftraege: SchmuggelAuftrag[];
    gesamtStrafe: number;
    bestechungsBetrag: number;
}

export interface ZollEvent {
    schiffNummer: number;
    hafenId: number;
    kontrolle: ZollKontrolle;
}
