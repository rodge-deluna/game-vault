import type { Request, Response, NextFunction } from "express";
import prisma from "../db/prisma.js";
import { AdminRequiredError } from "../errors/authError.js";

// Use after `authenticate`, which puts the logged-in user's id in res.locals.
//
// The role is read from the database on every request instead of being stored
// in the JWT, so removing someone's admin role takes effect immediately rather
// than when their token expires.
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
    const user = await prisma.user.findUnique({
        where: { id: res.locals.userId },
        select: { role: true }
    });

    // A deleted user can still hold a valid token, so a missing user is also refused.
    if (user?.role !== "ADMIN") {
        throw new AdminRequiredError();
    }

    next();
}
