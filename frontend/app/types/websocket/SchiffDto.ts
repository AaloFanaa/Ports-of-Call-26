import Schiffsklasse from './Schiffsklasse';
import Schiffsstatus from './Schiffsstatus';
import RouteDto from "@/app/types/websocket/RouteDto";
import schiffsklasse from "./Schiffsklasse";
import schiffsstatus from "./Schiffsstatus";

class SchiffDto {
    private _nummer?: number;
    private _schiffName?: string;
    private _preis?: number;
    private _kapazitaet?: number;
    private _tankKapazitaet?: number;
    private _tankFuellung?: number;
    private _schiffTypeId?: number;
    private _schiffsklasse?: Schiffsklasse;
    private _schiffsstatus?: Schiffsstatus;
    private _hafen?: number;
    private _route? : RouteDto;
    private _weg? : number;
    private _verbrauch?: number;
    private _geschwindigkeit?: number;
    private _zustand?: number;
    private _zustandBeschreibung?: string;
    private _zustandMax?: number;
    private _zustandMin?: number;

    constructor(input: {
        nummer?: number;
        schiffName?: string;
        preis?: number;
        kapazitaet?: number;
        tankKapazitaet?: number;
        tankFuellung?: number;
        schiffTypeId?: number;
        schiffsklasse?: Schiffsklasse;
        schiffsstatus?: Schiffsstatus;
        hafen?: number;
        route?: RouteDto;
        weg?: number;
        verbrauch?: number;
        geschwindigkeit?: number;
        zustand?: number;
        zustandBeschreibung?: string;
        zustandMax?: number;
        zustandMin?: number;
    }) {
        this._nummer = input.nummer;
        this._schiffName = input.schiffName;
        this._preis = input.preis;
        this._kapazitaet = input.kapazitaet;
        this._tankKapazitaet = input.tankKapazitaet;
        this._tankFuellung = input.tankFuellung;
        this._schiffTypeId = input.schiffTypeId;
        this._schiffsklasse = input.schiffsklasse;
        this._schiffsstatus = input.schiffsstatus;
        this._hafen = input.hafen;
        this._route = input.route;
        this._weg = input.weg;
        this._verbrauch = input.verbrauch;
        this._geschwindigkeit = input.geschwindigkeit;
        this._zustand = input.zustand;
        this._zustandBeschreibung = input.zustandBeschreibung;
        this._zustandMax = input.zustandMax;
        this._zustandMin = input.zustandMin;
    }

    get nummer(): number | undefined {
        return this._nummer;
    }
    set nummer(nummer: number | undefined) {
        this._nummer = nummer;
    }

    get schiffName(): string | undefined {
        return this._schiffName;
    }
    set schiffName(schiffName: string | undefined) {
        this._schiffName = schiffName;
    }

    get preis(): number | undefined {
        return this._preis;
    }
    set preis(preis: number | undefined) {
        this._preis = preis;
    }

    get kapazitaet(): number | undefined {
        return this._kapazitaet;
    }
    set kapazitaet(kapazitaet: number | undefined) {
        this._kapazitaet = kapazitaet;
    }

    get tankKapazitaet(): number | undefined {
        return this._tankKapazitaet;
    }
    set tankKapazitaet(tank: number | undefined) {
        this._tankKapazitaet = tank;
    }

    get tankFuellung(): number | undefined {
        return this._tankFuellung;
    }
    set tankFuellung(tank: number | undefined) {
        this._tankFuellung = tank;
    }

    get schiffTypeId(): number | undefined {
        return this._schiffTypeId;
    }
    set schiffTypeId(schiffTypeId: number | undefined) {
        this._schiffTypeId = schiffTypeId;
    }

    get schiffsklasse(): Schiffsklasse | undefined {
        return this._schiffsklasse;
    }
    set schiffsklasse(schiffsklasse: Schiffsklasse | undefined) {
        this._schiffsklasse = schiffsklasse;
    }

    get schiffsstatus(): Schiffsstatus | undefined {
        return this._schiffsstatus;
    }
    set schiffsstatus(schiffsstatus: Schiffsstatus | undefined) {
        this._schiffsstatus = schiffsstatus;
    }

    get hafen(): number | undefined {
        return this._hafen;
    }
    set hafen(hafen: number | undefined) {
        this._hafen = hafen;
    }


    get route(): RouteDto | undefined {
        return this._route;
    }

    set route(value: RouteDto | undefined) {
        this._route = value;
    }

    get weg(): number | undefined {
        return this._weg;
    }

    set weg(value: number| undefined) {
        this._weg = value;
    }

    get verbrauch(): number | undefined {
        return this._verbrauch;
    }
    set verbrauch(verbrauch: number | undefined) {
        this._verbrauch = verbrauch;
    }

    get geschwindigkeit(): number | undefined {
        return this._geschwindigkeit;
    }
    set geschwindigkeit(geschwindigkeit: number | undefined) {
        this._geschwindigkeit = geschwindigkeit;
    }

    get zustand(): number | undefined {
        return this._zustand;
    }
    set zustand(zustand: number | undefined) {
        this._zustand = zustand;
    }

    get zustandBeschreibung(): string | undefined {
        return this._zustandBeschreibung;
    }
    set zustandBeschreibung(zustandBeschreibung: string | undefined) {
        this._zustandBeschreibung = zustandBeschreibung;
    }

    get zustandMax(): number | undefined {
        return this._zustandMax;
    }
    set zustandMax(zustandMax: number | undefined) {
        this._zustandMax = zustandMax;
    }

    get zustandMin(): number | undefined {
        return this._zustandMin;
    }
    set zustandMin(zustandMin: number | undefined) {
        this._zustandMin = zustandMin;
    }
}

export default SchiffDto;
