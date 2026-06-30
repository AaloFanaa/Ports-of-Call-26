import SchiffDto from './SchiffDto';

class ReedereiDto {
    private _nummer?: number;
    private _reedereiName?: string;
    private _inhaberName?: string;
    private _schiffe?: SchiffDto[];
    private _taler?: number;
    private _heimatHafen?: number;
    private _verkaufsFaktor?: number;
    private _bankrott?: boolean;

    constructor(input: {
        nummer?: number;
        reedereiName?: string;
        inhaberName?: string;
        schiffe?: SchiffDto[];
        taler?: number;
        heimatHafen?: number;
        verkaufsFaktor?: number;
        bankrott?: boolean;
    }) {
        this._nummer = input.nummer;
        this._reedereiName = input.reedereiName;
        this._inhaberName = input.inhaberName;
        this._schiffe = input.schiffe;
        this._taler = input.taler;
        this._heimatHafen = input.heimatHafen;
        this._verkaufsFaktor = input.verkaufsFaktor;
        this._bankrott = input.bankrott;
    }

    get nummer(): number | undefined {
        return this._nummer;
    }
    set nummer(nummer: number | undefined) {
        this._nummer = nummer;
    }

    get reedereiName(): string | undefined {
        return this._reedereiName;
    }
    set reedereiName(reedereiName: string | undefined) {
        this._reedereiName = reedereiName;
    }

    get inhaberName(): string | undefined {
        return this._inhaberName;
    }
    set inhaberName(inhaberName: string | undefined) {
        this._inhaberName = inhaberName;
    }

    get schiffe(): SchiffDto[] | undefined {
        return this._schiffe;
    }
    set schiffe(schiffe: SchiffDto[] | undefined) {
        this._schiffe = schiffe;
    }

    get taler(): number | undefined {
        return this._taler;
    }
    set taler(taler: number | undefined) {
        this._taler = taler;
    }

    get heimatHafen(): number | undefined {
        return this._heimatHafen;
    }
    set heimatHafen(heimatHafen: number | undefined) {
        this._heimatHafen = heimatHafen;
    }

    get verkaufsFaktor(): number | undefined {
        return this._verkaufsFaktor;
    }
    set verkaufsFaktor(verkaufsFaktor: number | undefined) {
        this._verkaufsFaktor = verkaufsFaktor;
    }

    get bankrott(): boolean | undefined {
        return this._bankrott;
    }

    set bankrott(bankrott: boolean | undefined) {
        this._bankrott = bankrott;
    }
}

export default ReedereiDto;
