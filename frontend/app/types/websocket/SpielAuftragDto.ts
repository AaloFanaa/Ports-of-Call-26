import RouteDto from "./RouteDto";

class SpielAuftragDto {
    private _typ?: string;
    private _fortschritt?: number;
    private _beschreibung?: string;
    private _totalTimeInSeconds?: number;
    private _schiffNummer?: number;
    private _startHafenId?: number;
    private _zielHafenId?: number;
    private _schiffTypeId?: number;
    private _schiffName?: string;
    private _route?: RouteDto;
    private _offsetPath?: string;
    private _animationDirection?: string;

    constructor(input: {
        typ?: string;
        fortschritt?: number;
        beschreibung?: string;
        totalTimeInSeconds?: number;
        schiffNummer?: number;
        startHafenId?: number;
        zielHafenId?: number;
        schiffTypeId?: number;
        schiffName?: string;
        route?: RouteDto;
        offsetPath?: string;
        animationDirection?: string;
    }) {
        this._typ = input.typ;
        this._fortschritt = input.fortschritt;
        this._beschreibung = input.beschreibung;
        this._totalTimeInSeconds = input.totalTimeInSeconds;
        this._schiffNummer = input.schiffNummer;
        this._startHafenId = input.startHafenId;
        this._zielHafenId = input.zielHafenId;
        this._schiffTypeId = input.schiffTypeId;
        this._schiffName = input.schiffName;
        this._route = input.route;
        this._offsetPath = input.offsetPath;
        this._animationDirection = input.animationDirection;
    }

    get typ(): string | undefined {
        return this._typ;
    }
    set typ(typ: string | undefined) {
        this._typ = typ;
    }

    get fortschritt(): number | undefined {
        return this._fortschritt;
    }
    set fortschritt(fortschritt: number | undefined) {
        this._fortschritt = fortschritt;
    }

    get beschreibung(): string | undefined {
        return this._beschreibung;
    }
    set beschreibung(beschreibung: string | undefined) {
        this._beschreibung = beschreibung;
    }

    get totalTimeInSeconds(): number | undefined {
        return this._totalTimeInSeconds;
    }
    set totalTimeInSeconds(totalTimeInSeconds: number | undefined) {
        this._totalTimeInSeconds = totalTimeInSeconds;
    }

    get schiffNummer(): number | undefined {
        return this._schiffNummer;
    }
    set schiffNummer(schiffNummer: number | undefined) {
        this._schiffNummer = schiffNummer;
    }

    get startHafenId(): number | undefined {
        return this._startHafenId;
    }
    set startHafenId(startHafenId: number | undefined) {
        this._startHafenId = startHafenId;
    }

    get zielHafenId(): number | undefined {
        return this._zielHafenId;
    }
    set zielHafenId(zielHafenId: number | undefined) {
        this._zielHafenId = zielHafenId;
    }

    get schiffTypeId(): number | undefined {
        return this._schiffTypeId;
    }
    set schiffTypeId(schiffTypeId: number | undefined) {
        this._schiffTypeId = schiffTypeId;
    }

    get schiffName(): string | undefined {
        return this._schiffName;
    }
    set schiffName(schiffName: string | undefined) {
        this._schiffName = schiffName;
    }

    get route(): RouteDto | undefined {
        return this._route;
    }
    set route(route: RouteDto | undefined) {
        this._route = route;
    }

    get offsetPath(): string | undefined {
        return this._offsetPath;
    }
    set offsetPath(offsetPath: string | undefined) {
        this._offsetPath = offsetPath;
    }

    get animationDirection(): string | undefined {
        return this._animationDirection;
    }
    set animationDirection(animationDirection: string | undefined) {
        this._animationDirection = animationDirection;
    }
}


export default SpielAuftragDto;
