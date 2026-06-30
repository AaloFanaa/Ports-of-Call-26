import HafenDto from './HafenDto';
import ReedereiDto from './ReedereiDto';
import RouteDto from './RouteDto';
import SpielAuftragDto from './SpielAuftragDto';

class WeltZustand {
    private _tickZaehler?: number;
    private _aktuellerTag?: number;
    private _reedereien?: ReedereiDto[];
    private _routen?: RouteDto[];
    private _haefen?: HafenDto[];
    private _neuerTag?: boolean;
    private _aktiveAuftraege?: SpielAuftragDto[];

    constructor(input: {
        tickZaehler?: number;
        aktuellerTag?: number;
        reedereien?: ReedereiDto[];
        routen?: RouteDto[];
        haefen?: HafenDto[];
        neuerTag?: boolean;
        aktiveAuftraege?: SpielAuftragDto[];
    }) {
        this._tickZaehler = input.tickZaehler;
        this._aktuellerTag = input.aktuellerTag;
        this._reedereien = input.reedereien;
        this._routen = input.routen;
        this._haefen = input.haefen;
        this._neuerTag = input.neuerTag;
        this._aktiveAuftraege = input.aktiveAuftraege;
    }

    get tickZaehler(): number | undefined {
        return this._tickZaehler;
    }
    set tickZaehler(tickZaehler: number | undefined) {
        this._tickZaehler = tickZaehler;
    }

    get aktuellerTag(): number | undefined {
        return this._aktuellerTag;
    }
    set aktuellerTag(aktuellerTag: number | undefined) {
        this._aktuellerTag = aktuellerTag;
    }

    get reedereien(): ReedereiDto[] | undefined {
        return this._reedereien;
    }
    set reedereien(reedereien: ReedereiDto[] | undefined) {
        this._reedereien = reedereien;
    }

    get routen(): RouteDto[] | undefined {
        return this._routen;
    }
    set routen(routen: RouteDto[] | undefined) {
        this._routen = routen;
    }

    get haefen(): HafenDto[] | undefined {
        return this._haefen;
    }
    set haefen(haefen: HafenDto[] | undefined) {
        this._haefen = haefen;
    }

    get neuerTag(): boolean | undefined {
        return this._neuerTag;
    }
    set neuerTag(neuerTag: boolean | undefined) {
        this._neuerTag = neuerTag;
    }

    get aktiveAuftraege(): SpielAuftragDto[] | undefined {
        return this._aktiveAuftraege;
    }
    set aktiveAuftraege(aktiveAuftraege: SpielAuftragDto[] | undefined) {
        this._aktiveAuftraege = aktiveAuftraege;
    }
}

export default WeltZustand;
