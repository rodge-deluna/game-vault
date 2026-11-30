export class GameNotFoundError extends Error {
    constructor() {
        super("Game not found");
    }
}

export class GameAlreadyExistsError extends Error {
    // Local id of the game that was already imported, so the client can link to it
    gameId: number;

    constructor(gameId: number) {
        super("Game has already been imported");
        this.name = "GameAlreadyExistsError";
        this.gameId = gameId;
    }
}

export class RawgGameNotFoundError extends Error {
    constructor() {
        super("Game not found on RAWG");
        this.name = "RawgGameNotFoundError";
    }
}
