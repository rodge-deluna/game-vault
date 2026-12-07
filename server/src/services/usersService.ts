import bcryptjs from "bcryptjs";
import prisma from "../db/prisma.js";
import { UserNotFoundError } from "../errors/userError.js";
import { removePassword } from "../utils/userUtils.js";
import type { CreateUserInput } from "../validators/userValidator.js";

export async function createUser(data: CreateUserInput) {
    const hashedPassword = await bcryptjs.hash(data.password, 10);

    const user = await prisma.user.create({
        data: {
            ...data,
            password: hashedPassword
        }
    });

    return removePassword(user);
}

// The only user fields that public endpoints may return. Listing the safe
// fields (instead of removing the private ones) means a field added to User
// later stays private until someone chooses to add it here.
const publicUserSelect = {
    id: true,
    username: true
} as const;

export async function getUserById(userId: number) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: publicUserSelect
    });

    if (!user) {
        throw new UserNotFoundError();
    }

    return user;
}

export async function getUsers() {
    return prisma.user.findMany({
        select: publicUserSelect,
        orderBy: { id: "asc" }
    });
}

export async function getMyReviews(userId: number) {
    return prisma.review.findMany({
        where: {
            userId
        },
        include: {
            game: true
        }
    });
}

export async function updateUser(userId: number, data: CreateUserInput) {
    await getUserById(userId);

    const hashedPassword = await bcryptjs.hash(data.password, 10);

    const user = await prisma.user.update({
        where: { id: userId },
        data: {
            ...data,
            password: hashedPassword
        }
    });

    return removePassword(user);
}

export async function deleteUser(userId: number) {
    await getUserById(userId);

    return prisma.user.delete({
        where: { id: userId }
    });
}
