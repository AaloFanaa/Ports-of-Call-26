export interface SchiffDto {
    id: number | null;
    name: string | null;
    preis: number;
    geschwindigkeit: number;
    kapazitaet: number;
    tankKapazitaet: number;
    schiffsklasse: string | null;
}

export interface SchiffsangebotDto {
    angebotNummer: number;
    sessionId: string;
    schiff: SchiffDto;
    schiffsklasse: string;
    aktuellerTag: number;
    erstelltAmTick: number;
    gekauft: boolean;
}
