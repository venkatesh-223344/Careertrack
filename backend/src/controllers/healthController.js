function countByField(items, field, knownValues) {
    const counts = {};
    for (const value of knownValues) {
        counts[value] = 0;
    }
    for (const item of items) {
        const key = item[field];
        if (key) {
            counts[key] = (counts[key] || 0) + 1;
        }
    }
    return counts;
}

function createHealthController({ repositories, getDbStatus }) {
    return {
        root(req, res) {
            res.json({
                status: "ok",
                service: "CareerTrack Backend",
                version: "1.0.0",
                health: "/api/health"
            });
        },

        health(req, res) {
            const database = getDbStatus();
            const statusCode = database.connected ? 200 : 503;
            res.status(statusCode).json({
                status: database.connected ? "ok" : "degraded",
                uptimeSeconds: Math.round(process.uptime()),
                timestamp: new Date().toISOString(),
                database
            });
        },

        async stats(req, res) {
            const [skills, projects] = await Promise.all([
                repositories.skills.findAll(),
                repositories.projects.findAll()
            ]);

            const totalProgress = skills.reduce(
                (sum, skill) => sum + (Number(skill.progress) || 0),
                0
            );
            const averageSkillProgress = skills.length
                ? Math.round(totalProgress / skills.length)
                : 0;

            res.json({
                totalSkills: skills.length,
                totalProjects: projects.length,
                averageSkillProgress,
                skillsByLevel: countByField(skills, "level", [
                    "Beginner",
                    "Intermediate",
                    "Advanced"
                ]),
                projectsByStatus: countByField(projects, "status", [
                    "Planning",
                    "In Progress",
                    "Completed"
                ])
            });
        }
    };
}

module.exports = {
    createHealthController
};
