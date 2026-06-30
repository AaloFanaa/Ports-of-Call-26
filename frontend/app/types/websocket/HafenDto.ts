class HafenDto {
    private _nummer?: number;
    private _hafenName?: string;
    private _treibstoffPreisProProzent?: number;
    private _svgId?: string;
    private _zielHaefen?: number[];

    constructor(input: { nummer?: number; hafenName?: string; treibstoffPreisProProzent?: number; svgId?: string; zielHaefen?: number[] }) {
        this._nummer = input.nummer;
        this._hafenName = input.hafenName;
        this._treibstoffPreisProProzent = input.treibstoffPreisProProzent;
        this._svgId = input.svgId;
        this._zielHaefen = input.zielHaefen;
    }

    get nummer(): number | undefined {
        return this._nummer;
    }
    set nummer(nummer: number | undefined) {
        this._nummer = nummer;
    }

    get hafenName(): string | undefined {
        return this._hafenName;
    }
    set hafenName(hafenName: string | undefined) {
        this._hafenName = hafenName;
    }

    get treibstoffPreisProProzent(): number | undefined {
        return this._treibstoffPreisProProzent;
    }
    set treibstoffPreisProProzent(treibstoffPreisProProzent: number | undefined) {
        this._treibstoffPreisProProzent = treibstoffPreisProProzent;
    }

    get svgId(): string | undefined {
        return this._svgId;
    }
    set svgId(svgId: string | undefined) {
        this._svgId = svgId;
    }

    get zielHaefen(): number[] | undefined {
        return this._zielHaefen;
    }
    set zielHaefen(zielHaefen: number[] | undefined) {
        this._zielHaefen = zielHaefen;
    }
}

export default HafenDto;
