class RouteDto {
    private _nummer?: number;
    private _herkunftsHafen?: number;
    private _zielHafen?: number;
    private _distanz?: number;
    private _svgId?: string;
    private _reverse?: boolean;

    constructor(input: { nummer?: number; herkunftsHafen?: number; zielHafen?: number; distanz?: number; svgId?: string; reverse?: boolean }) {
        this._nummer = input.nummer;
        this._herkunftsHafen = input.herkunftsHafen;
        this._zielHafen = input.zielHafen;
        this._distanz = input.distanz;
        this._svgId = input.svgId;
        this._reverse = input.reverse;
    }

    get nummer(): number | undefined {
        return this._nummer;
    }
    set nummer(nummer: number | undefined) {
        this._nummer = nummer;
    }

    get herkunftsHafen(): number | undefined {
        return this._herkunftsHafen;
    }
    set herkunftsHafen(herkunftsHafen: number | undefined) {
        this._herkunftsHafen = herkunftsHafen;
    }

    get zielHafen(): number | undefined {
        return this._zielHafen;
    }
    set zielHafen(zielHafen: number | undefined) {
        this._zielHafen = zielHafen;
    }

    get distanz(): number | undefined {
        return this._distanz;
    }
    set distanz(distanz: number | undefined) {
        this._distanz = distanz;
    }

    get svgId(): string | undefined {
        return this._svgId;
    }
    set svgId(svgId: string | undefined) {
        this._svgId = svgId;
    }

    get reverse(): boolean | undefined {
        return this._reverse;
    }
    set reverse(reverse: boolean | undefined) {
        this._reverse = reverse;
    }
}

export default RouteDto;
