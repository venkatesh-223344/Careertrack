const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { initDatabase } = require("../src/config/database");
const { createApp } = require("../src/app");

async function startTestServer(dataFilePath) {
    const config = {
        nodeEnv: "test",
        port: 0,
        mongoUri: "",
        dbDriver: "local",
        mongoConnectTimeoutMs: 1000,
        corsOrigin: "*",
        dataFilePath,
        rateLimitMax: 1000,
        rateLimitWindowMs: 60000
    };

    const db = await initDatabase(config);
    const app = createApp({
        config,
        repositories: db.repositories,
        getDbStatus: db.getStatus,
        enableLogging: false,
        enableRateLimit: false
    });

    const server = await new Promise((resolve) => {
        const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
    });

    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    return {
        baseUrl,
        async close() {
            await new Promise((resolve, reject) => {
                server.close((err) => (err ? reject(err) : resolve()));
            });
            await db.disconnect();
        }
    };
}

async function jsonRequest(baseUrl, route, options = {}) {
    const response = await fetch(`${baseUrl}${route}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });
    const text = await response.text();
    const body = text ? JSON.parse(text) : null;
    return { status: response.status, headers: response.headers, body };
}

describe("CareerTrack Backend API", () => {
    let tempDir;
    let dataFilePath;
    let testServer;

    before(async () => {
        tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "careertrack-test-"));
        dataFilePath = path.join(tempDir, "careertrack.json");
        testServer = await startTestServer(dataFilePath);
    });

    after(async () => {
        if (testServer) {
            await testServer.close();
        }
        if (tempDir) {
            await fs.rm(tempDir, { recursive: true, force: true });
        }
    });

    it("serves root, health, and security/CORS headers", async () => {
        const root = await jsonRequest(testServer.baseUrl, "/");
        assert.equal(root.status, 200);
        assert.equal(root.body.status, "ok");
        assert.equal(root.headers.get("x-content-type-options"), "nosniff");
        assert.equal(root.headers.get("access-control-allow-origin"), "*");

        const health = await jsonRequest(testServer.baseUrl, "/api/health");
        assert.equal(health.status, 200);
        assert.equal(health.body.status, "ok");
        assert.equal(health.body.database.connected, true);
        assert.equal(health.body.database.driver, "local");
    });

    it("validates and performs full CRUD on /api/skills", async () => {
        const initial = await jsonRequest(testServer.baseUrl, "/api/skills");
        assert.equal(initial.status, 200);
        assert.deepEqual(initial.body, []);

        const invalid = await jsonRequest(testServer.baseUrl, "/api/skills", {
            method: "POST",
            body: JSON.stringify({ name: "  ", level: "Expert", progress: 150 })
        });
        assert.equal(invalid.status, 400);
        assert.equal(invalid.body.code, "VALIDATION_ERROR");
        assert.equal(invalid.body.details.length, 3);

        const created = await jsonRequest(testServer.baseUrl, "/api/skills", {
            method: "POST",
            body: JSON.stringify({
                name: "  React  ",
                level: "Intermediate",
                progress: 65
            })
        });
        assert.equal(created.status, 201);
        assert.equal(created.body.name, "React");
        assert.equal(created.body.level, "Intermediate");
        assert.equal(created.body.progress, 65);
        assert.match(created.body._id, /^[a-f0-9]{24}$/);

        const skillId = created.body._id;

        const filtered = await jsonRequest(
            testServer.baseUrl,
            "/api/skills?level=Intermediate&search=rea"
        );
        assert.equal(filtered.status, 200);
        assert.equal(filtered.body.length, 1);
        assert.equal(filtered.body[0]._id, skillId);

        // Frontend PUT sends only { level, progress }
        const updated = await jsonRequest(testServer.baseUrl, `/api/skills/${skillId}`, {
            method: "PUT",
            body: JSON.stringify({ level: "Advanced", progress: 90 })
        });
        assert.equal(updated.status, 200);
        assert.equal(updated.body.name, "React");
        assert.equal(updated.body.level, "Advanced");
        assert.equal(updated.body.progress, 90);

        const badId = await jsonRequest(testServer.baseUrl, "/api/skills/not-an-id");
        assert.equal(badId.status, 400);

        const missing = await jsonRequest(
            testServer.baseUrl,
            "/api/skills/000000000000000000000000"
        );
        assert.equal(missing.status, 404);

        const emptyPatch = await jsonRequest(testServer.baseUrl, `/api/skills/${skillId}`, {
            method: "PATCH",
            body: JSON.stringify({})
        });
        assert.equal(emptyPatch.status, 400);

        const deleted = await jsonRequest(testServer.baseUrl, `/api/skills/${skillId}`, {
            method: "DELETE"
        });
        assert.equal(deleted.status, 200);

        const deletedAgain = await jsonRequest(
            testServer.baseUrl,
            `/api/skills/${skillId}`,
            { method: "DELETE" }
        );
        assert.equal(deletedAgain.status, 404);
    });

    it("validates and performs full CRUD on /api/projects and computes /api/stats", async () => {
        const badProject = await jsonRequest(testServer.baseUrl, "/api/projects", {
            method: "POST",
            body: JSON.stringify({ name: "Test", status: "Unknown" })
        });
        assert.equal(badProject.status, 400);
        assert.equal(badProject.body.code, "VALIDATION_ERROR");

        const skillRes = await jsonRequest(testServer.baseUrl, "/api/skills", {
            method: "POST",
            body: JSON.stringify({ name: "Node.js", level: "Advanced", progress: 80 })
        });
        assert.equal(skillRes.status, 201);

        const created = await jsonRequest(testServer.baseUrl, "/api/projects", {
            method: "POST",
            body: JSON.stringify({
                name: "HireLens AI",
                description: "Resume and job match analyzer",
                technology: "React, Node.js, MongoDB",
                status: "In Progress"
            })
        });
        assert.equal(created.status, 201);
        assert.match(created.body._id, /^[a-f0-9]{24}$/);

        const projectId = created.body._id;

        const filtered = await jsonRequest(
            testServer.baseUrl,
            "/api/projects?status=In%20Progress&search=hire"
        );
        assert.equal(filtered.status, 200);
        assert.equal(filtered.body.length, 1);

        const updated = await jsonRequest(
            testServer.baseUrl,
            `/api/projects/${projectId}`,
            {
                method: "PUT",
                body: JSON.stringify({ status: "Completed" })
            }
        );
        assert.equal(updated.status, 200);
        assert.equal(updated.body.status, "Completed");

        const stats = await jsonRequest(testServer.baseUrl, "/api/stats");
        assert.equal(stats.status, 200);
        assert.equal(stats.body.totalSkills, 1);
        assert.equal(stats.body.totalProjects, 1);
        assert.equal(stats.body.averageSkillProgress, 80);
        assert.equal(stats.body.skillsByLevel.Advanced, 1);
        assert.equal(stats.body.projectsByStatus.Completed, 1);
    });

    it("handles malformed JSON, unknown routes, and persists data across restarts", async () => {
        const badJsonRes = await fetch(`${testServer.baseUrl}/api/skills`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{bad json"
        });
        assert.equal(badJsonRes.status, 400);
        const badJsonBody = await badJsonRes.json();
        assert.equal(badJsonBody.code, "INVALID_JSON");

        const unknown = await jsonRequest(testServer.baseUrl, "/api/unknown-route");
        assert.equal(unknown.status, 404);
        assert.equal(unknown.body.code, "ROUTE_NOT_FOUND");

        await testServer.close();
        testServer = await startTestServer(dataFilePath);

        const skillsAfterRestart = await jsonRequest(testServer.baseUrl, "/api/skills");
        const projectsAfterRestart = await jsonRequest(testServer.baseUrl, "/api/projects");
        assert.equal(skillsAfterRestart.body.length, 1);
        assert.equal(skillsAfterRestart.body[0].name, "Node.js");
        assert.equal(projectsAfterRestart.body.length, 1);
        assert.equal(projectsAfterRestart.body[0].name, "HireLens AI");
    });
});
