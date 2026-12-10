import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../app.js";
import prisma from "../db/prisma.js";

describe("POST /users", () => {
    beforeEach(async () => {
        await prisma.user.deleteMany();
    });

    it("creates a user", async () => {
        const response = await request(app)
            .post("/users")
            .send({
                username: "testuser",
                email: "test@example.com",
                password: "password123"
            });

        expect(response.status).toBe(201);
        expect(response.body.username).toBe("testuser");
        expect(response.body.email).toBe("test@example.com");
        expect(response.body.password).toBeUndefined();

        const user = await prisma.user.findUnique({
            where: {
                email: "test@example.com"
            }
        });

        expect(user).not.toBeNull();
        expect(user?.password).not.toBe("password123");
    });
});


describe("PUT /users/me", () => {
    let token: string;

    beforeEach(async () => {
        await prisma.user.deleteMany();

        await request(app)
            .post("/users")
            .send({
                username: "testuser",
                email: "test@example.com",
                password: "password123"
            });

        const response = await request(app)
            .post("/auth/login")
            .send({
                email: "test@example.com",
                password: "password123"
            });

        token = response.body.token;
    });

    it("let user update their credentials", async () => {
        const response = await request(app)
            .put("/users/me").send({
                username: "updateduser",
                email: "updated@example.com",
                password: "newpassword123"
            }).set("Authorization", `Bearer ${token}`)

        expect(response.status).toBe(200);
        expect(response.body.email).toBe("updated@example.com");

        const updatedUser = await prisma.user.findUnique({
            where: {
                email: "updated@example.com"
            }
        });

        expect(updatedUser).not.toBeNull();
        expect(updatedUser?.username).toBe("updateduser");
        expect(updatedUser?.password).not.toBe("newpassword123");
    })

    it("prevents unauthorized updates", async () => {
        const response = await request(app)
            .put("/users/me")
            .send({
                username: "updateduser",
                email: "updated@example.com",
                password: "newpassword123"
            });

        expect(response.status).toBe(401);

        const user = await prisma.user.findUnique({
            where: {
                email: "test@example.com"
            }
        });

        expect(user).not.toBeNull();
        expect(user?.email).toBe("test@example.com");
    });
})

describe("DELETE /users/me", () => {
    let token: string;

    beforeEach(async () => {
        await prisma.user.deleteMany();

        await request(app)
            .post("/users")
            .send({
                username: "testuser",
                email: "test@example.com",
                password: "password123"
            });

        const response = await request(app)
            .post("/auth/login")
            .send({
                email: "test@example.com",
                password: "password123"
            });

        token = response.body.token;
    });

    it("let user delete their account", async () => {
        const response = await request(app)
            .delete("/users/me").set("Authorization", `Bearer ${token}`)

        expect(response.status).toBe(204);

        const deletedUser = await prisma.user.findUnique({
            where: {
                email: "test@example.com"
            }
        });

        expect(deletedUser).toBeNull();
    })

    it("prevents unauthorized deletion", async () => {
        const response = await request(app)
            .delete("/users/me")

        expect(response.status).toBe(401);

        const user = await prisma.user.findUnique({
            where: {
                email: "test@example.com"
            }
        });

        expect(user).not.toBeNull();
    })
})
// GET /users and GET /users/:userId work without logging in, so they must
// only return public fields. These tests stop the email leak from coming back.
describe("GET /users", () => {
    beforeEach(async () => {
        await prisma.user.deleteMany();

        await request(app)
            .post("/users")
            .send({ username: "testuser", email: "test@example.com", password: "password123" });

        await request(app)
            .post("/users")
            .send({ username: "otheruser", email: "other@example.com", password: "password123" });
    });

    it("lists users with only their id and username", async () => {
        const response = await request(app).get("/users");

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);

        for (const user of response.body) {
            expect(Object.keys(user).sort()).toEqual(["id", "username"]);
        }

        expect(JSON.stringify(response.body)).not.toContain("@example.com");
    });
});

describe("GET /users/:userId", () => {
    let userId: number;

    beforeEach(async () => {
        await prisma.user.deleteMany();

        const response = await request(app)
            .post("/users")
            .send({ username: "testuser", email: "test@example.com", password: "password123" });

        userId = response.body.id;
    });

    it("returns only the user's id and username", async () => {
        const response = await request(app).get(`/users/${userId}`);

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ id: userId, username: "testuser" });
    });

    it("returns 404 for a user that doesn't exist", async () => {
        const response = await request(app).get(`/users/${userId + 1}`);

        expect(response.status).toBe(404);
    });
});

describe("user roles", () => {
    beforeEach(async () => {
        await prisma.user.deleteMany();
    });

    it("ignores a role sent when signing up", async () => {
        const response = await request(app)
            .post("/users")
            .send({
                username: "sneakyuser",
                email: "sneaky@example.com",
                password: "password123",
                role: "ADMIN"
            });

        expect(response.status).toBe(201);

        const user = await prisma.user.findUnique({
            where: { email: "sneaky@example.com" }
        });
        expect(user?.role).toBe("USER");
    });
});
