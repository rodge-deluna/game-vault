import { Prisma } from "@prisma/client";
import prisma from "../db/prisma.js";
import {
    GameAlreadyExistsError,
    GameNotFoundError
} from "../errors/gameError.js";
import type { CreateGameInput, GetGamesQuery } from "../validators/gameValidator.js";
import * as rawgService from "./rawgService.js";

export async function getGameById(id: number) {
    const game = await prisma.game.findUnique({
        where: { id },
        include: {
            _count: {
                select: {
                    reviews: true
                }
            }
        }
    });

    if (!game) {
        throw new GameNotFoundError();
    }

    const ratingStats = await prisma.review.aggregate({
        where: {
            gameId: id
        },
        _avg: {
            rating: true
        }
    });

    const { _count, ...gameData } = game;

    return {
        ...gameData,
        reviewCount: _count.reviews,
        averageRating: ratingStats._avg.rating
    };
}

export async function createGame(data: CreateGameInput) {
    return prisma.game.create({
        data
    });
}

export async function getGames({
    search,
    sort,
    order,
    page,
    limit
}: GetGamesQuery) {
    const query: Prisma.GameFindManyArgs = {};
    const skip = (page - 1) * limit;

    if (search !== undefined) {
        query.where = {
            title: {
                contains: search.trim(),
                mode: "insensitive"
            }
        };
    }

    if (sort !== undefined) {
        query.orderBy = {
            [sort]: order ?? "asc"
        };
    }

    query.skip = skip;
    query.take = limit;

    const games = await prisma.game.findMany(query);

    const total = await prisma.game.count({
        where: query.where
    });

    const reviewStats = await prisma.review.groupBy({
        by: ["gameId"],
        _count: {
            rating: true
        },
        _avg: {
            rating: true
        },
        where: {
            gameId: {
                in: games.map((game) => game.id)
            }
        }
    });

    const reviewStatsByGameId = new Map(
        reviewStats.map((stats) => [stats.gameId, stats])
    );

    const gamesWithStats = games.map((game) => {
        const stats = reviewStatsByGameId.get(game.id);

        return {
            ...game,
            reviewCount: stats?._count.rating ?? 0,
            averageRating: stats?._avg.rating ?? null
        };
    });

    return {
        data: gamesWithStats,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}

export async function updateGame(id: number, data: CreateGameInput) {
    try {
        return await prisma.game.update({
            where: { id },
            data
        });
    } catch (err) {
        if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === "P2025"
        ) {
            throw new GameNotFoundError();
        }

        throw err;
    }
}

export async function deleteGame(id: number) {
    try {
        return await prisma.game.delete({
            where: { id }
        });
    } catch (err) {
        if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === "P2025"
        ) {
            throw new GameNotFoundError();
        }

        throw err;
    }
}

export async function ensureGameExists(id: number) {
    const game = await prisma.game.findUnique({
        where: { id },
        select: {
            id: true
        }
    });

    if (!game) {
        throw new GameNotFoundError();
    }
}

async function findGameIdByExternalId(externalId: number) {
    const game = await prisma.game.findUnique({
        where: { externalId },
        select: { id: true }
    });

    return game?.id ?? null;
}

export async function importGame(externalId: number) {
    // Check locally first so an already-imported game doesn't use up a RAWG request
    const existingId = await findGameIdByExternalId(externalId);

    if (existingId !== null) {
        throw new GameAlreadyExistsError(existingId);
    }

    const externalGame = await rawgService.getGameById(externalId);

    try {
        return await prisma.game.create({
            data: {
                externalId: externalGame.externalId,
                title: externalGame.title,
                genre: externalGame.genre,
                releaseDate: externalGame.releaseDate
                    ? new Date(externalGame.releaseDate)
                    : null,
                backgroundImage: externalGame.backgroundImage
            }
        });
    } catch (err) {
        if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            err.code === "P2002"
        ) {
            // Someone else imported it between our check and the insert
            const existingId = await findGameIdByExternalId(externalId);

            if (existingId !== null) {
                throw new GameAlreadyExistsError(existingId);
            }
        }

        throw err;
    }
}