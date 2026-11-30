import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import app from "../app.js";
import prisma from "../db/prisma.js";
import { createTestUserAndLogin } from "./helpers/auth.js";

const rawgEldenRing = {
    id: 326243,
    name: "Elden Ring",
    released: "2022-02-25",
    background_image: "elden-ring.jpg",
    genres: [{ name: "Action" }, { name: "RPG" }]
};

function mockRawg(body: unknown, ok = true, status = 200) {
    return vi.spyOn(global, "fetch").mockResolvedValue({
        ok,
        status,
        json: async () => body
    } as Response);
}

describe("Import RAWG game", () => {
    let token: string;

    beforeEach(async () => {
        await prisma.backlog.deleteMany();
        await prisma.review.deleteMany();
        await prisma.game.deleteMany();
        await prisma.user.deleteMany();

        const testUser = await createTestUserAndLogin({
            username: "testuser",
            email: "test@example.com",
            password: "password123"
        });

        token = testUser.token;
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("imports a game from RAWG", async () => {
        const fetchSpy = mockRawg(rawgEldenRing);

        const response = await request(app)
            .post("/external-games/326243/import")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({
            externalId: 326243,
            title: "Elden Ring",
            genre: "Action",
            backgroundImage: "elden-ring.jpg"
        });
        expect(response.body.id).not.toBe(326243);
        expect(new Date(response.body.releaseDate).toISOString())
            .toBe("2022-02-25T00:00:00.000Z");

        const calledUrl = String(fetchSpy.mock.calls[0]?.[0]);
        expect(calledUrl).toContain("/games/326243");

        const saved = await prisma.game.findUnique({ where: { externalId: 326243 } });
        expect(saved?.title).toBe("Elden Ring");
    });

    it("handles a game with no release date or genres", async () => {
        mockRawg({ ...rawgEldenRing, released: null, genres: [] });

        const response = await request(app)
            .post("/external-games/326243/import")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(201);
        expect(response.body.releaseDate).toBeNull();
        expect(response.body.genre).toBeNull();
    });

    it("returns 409 with the existing game's id when already imported", async () => {
        const fetchSpy = mockRawg(rawgEldenRing);

        const first = await request(app)
            .post("/external-games/326243/import")
            .set("Authorization", `Bearer ${token}`);

        const response = await request(app)
            .post("/external-games/326243/import")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(409);
        expect(response.body.gameId).toBe(first.body.id);
        expect(await prisma.game.count()).toBe(1);
        // The second import is answered locally without calling RAWG
        expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it("requires authentication", async () => {
        const fetchSpy = mockRawg(rawgEldenRing);

        const response = await request(app)
            .post("/external-games/326243/import");

        expect(response.status).toBe(401);
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("rejects an invalid external ID", async () => {
        const fetchSpy = mockRawg(rawgEldenRing);

        const response = await request(app)
            .post("/external-games/abc/import")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("returns 404 when RAWG has no game with that ID", async () => {
        mockRawg({ detail: "Not found." }, false, 404);

        const response = await request(app)
            .post("/external-games/999999999/import")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
    });
});
