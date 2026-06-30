export interface LobbyPlayer {
    reedereiNummer: number;
    reedereiName: string;
    inhaberName: string;
    isReady: boolean;
}

export interface LobbyState {
    players: LobbyPlayer[];
    gameStarted: boolean;
    allPlayersReady: boolean;
}
