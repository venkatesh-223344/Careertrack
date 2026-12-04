const { NotFoundError } = require("../utils/errors");
const { assertValidId } = require("../validators/common");

function createCrudController({
    resourceName,
    repository,
    validateCreate,
    validateUpdate,
    validateQuery
}) {
    return {
        async list(req, res) {
            const filter = validateQuery ? validateQuery(req.query) : {};
            const items = await repository.findAll(filter);
            res.json(items);
        },

        async getById(req, res) {
            const id = assertValidId(req.params.id, resourceName);
            const item = await repository.findById(id);
            if (!item) {
                throw new NotFoundError(`${resourceName} not found`);
            }
            res.json(item);
        },

        async create(req, res) {
            const payload = validateCreate(req.body);
            const created = await repository.create(payload);
            res.status(201).json(created);
        },

        async update(req, res) {
            const id = assertValidId(req.params.id, resourceName);
            const updates = validateUpdate(req.body);
            const updated = await repository.updateById(id, updates);
            if (!updated) {
                throw new NotFoundError(`${resourceName} not found`);
            }
            res.json(updated);
        },

        async remove(req, res) {
            const id = assertValidId(req.params.id, resourceName);
            const deleted = await repository.deleteById(id);
            if (!deleted) {
                throw new NotFoundError(`${resourceName} not found`);
            }
            res.json({
                message: `${resourceName} deleted successfully`,
                id
            });
        }
    };
}

module.exports = {
    createCrudController
};
