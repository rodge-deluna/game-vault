import { Router } from "express";
import { getGames, getGameById, createGame, updateGame, deleteGame } from "../controllers/gamesController.js";
import { createGameSchema, getGamesQuerySchema, gameIdParamSchema } from "../validators/gameValidator.js";
import {
    validateBody,
    validateQuery,
    validateParams
} from "../middleware/validate.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/", validateQuery(getGamesQuerySchema), getGames);

router.get("/:id", validateParams(gameIdParamSchema), getGameById);

// Games are shared by every user (deleting one also deletes everyone's reviews
// and backlog entries for it), so only admins may add, change or delete them.
// Regular users add games through the RAWG import instead.
router.post("/", authenticate, requireAdmin, validateBody(createGameSchema), createGame);

router.put("/:id", authenticate, requireAdmin, validateParams(gameIdParamSchema), validateBody(createGameSchema), updateGame);

router.delete("/:id", authenticate, requireAdmin, validateParams(gameIdParamSchema), deleteGame);

export default router;