
class LobbyReadyRequest {
  private _ready?: boolean;

  constructor(input: {
    ready?: boolean,
  }) {
    this._ready = input.ready;
  }

  get ready(): boolean | undefined { return this._ready; }
  set ready(ready: boolean | undefined) { this._ready = ready; }
}
export default LobbyReadyRequest;
