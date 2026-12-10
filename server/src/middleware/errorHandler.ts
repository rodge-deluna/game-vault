import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";

import {
    GameAlreadyExistsError,
    GameNotFoundError,
    RawgGameNotFoundError
} from "../errors/gameError.js";
import {
    ReviewNotFoundError,
    ReviewForbiddenError,
    ReviewAlreadyExistsError
} from "../errors/reviewError.js";
import { UserNotFoundError } from "../errors/userError.js";
import { AdminRequiredError, InvalidCredentialsError } from "../errors/authError.js";
import {
    BacklogAlreadyExistsError,
    BacklogNotFoundError
} from "../errors/backlogError.js";

export const errorHandler: ErrorRequestHandler = (
    error,
    req,
    res,
    next
) => {
    if (
        error instanceof GameNotFoundError ||
        error instanceof RawgGameNotFoundError ||
        error instanceof ReviewNotFoundError ||
        error instanceof UserNotFoundError ||
        error instanceof BacklogNotFoundError
    ) {
        return res.status(404).json({
            message: error.message
        });
    }

    if (error instanceof InvalidCredentialsError) {
        return res.status(401).json({
            message: error.message
        });
    }

    if (
        error instanceof ReviewForbiddenError ||
        error instanceof AdminRequiredError
    ) {
        return res.status(403).json({
            message: error.message
        });
    }

    if (error instanceof GameAlreadyExistsError) {
        return res.status(409).json({
            message: error.message,
            gameId: error.gameId
        });
    }

    if (
        error instanceof ReviewAlreadyExistsError ||
        error instanceof BacklogAlreadyExistsError
    ) {
        return res.status(409).json({
            message: error.message
        });
    }

    if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
    ) {
        return res.status(409).json({
            message: "Unique constraint failed"
        });
    }

    console.error(error);

    return res.status(500).json({
        message: "Internal Server Error"
    });
};