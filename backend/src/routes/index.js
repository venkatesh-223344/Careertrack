const express = require("express");
const { createCrudController } = require("../controllers/crudController");
const { createHealthController } = require("../controllers/healthController");
const { createResourceRouter } = require("./createResourceRouter");
const {
    validateCreateSkill,
    validateUpdateSkill,
    validateSkillQuery
} = require("../validators/skillValidator");
const {
    validateCreateProject,
    validateUpdateProject,
    validateProjectQuery
} = require("../validators/projectValidator");

function createApiRouter({ repositories, getDbStatus }) {
    const router = express.Router();

    const healthController = createHealthController({ repositories, getDbStatus });

    const skillController = createCrudController({
        resourceName: "Skill",
        repository: repositories.skills,
        validateCreate: validateCreateSkill,
        validateUpdate: validateUpdateSkill,
        validateQuery: validateSkillQuery
    });

    const projectController = createCrudController({
        resourceName: "Project",
        repository: repositories.projects,
        validateCreate: validateCreateProject,
        validateUpdate: validateUpdateProject,
        validateQuery: validateProjectQuery
    });

    router.get("/health", healthController.health);
    router.get("/stats", healthController.stats);
    router.use("/skills", createResourceRouter(skillController));
    router.use("/projects", createResourceRouter(projectController));

    return {
        apiRouter: router,
        healthController
    };
}

module.exports = {
    createApiRouter
};
