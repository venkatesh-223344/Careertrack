const mongoose = require("mongoose");

const PROJECT_STATUSES = ["Planning", "In Progress", "Completed"];

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Project name is required"],
            trim: true,
            minlength: [1, "Project name cannot be empty"],
            maxlength: [120, "Project name must be at most 120 characters"]
        },
        description: {
            type: String,
            required: [true, "Project description is required"],
            trim: true,
            minlength: [1, "Project description cannot be empty"],
            maxlength: [2000, "Project description must be at most 2000 characters"]
        },
        technology: {
            type: String,
            required: [true, "Project technology is required"],
            trim: true,
            minlength: [1, "Project technology cannot be empty"],
            maxlength: [300, "Project technology must be at most 300 characters"]
        },
        status: {
            type: String,
            required: [true, "Project status is required"],
            trim: true,
            enum: {
                values: PROJECT_STATUSES,
                message: "Status must be one of: Planning, In Progress, Completed"
            }
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

projectSchema.index({ createdAt: -1 });
projectSchema.index({ status: 1 });

const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);
Project.PROJECT_STATUSES = PROJECT_STATUSES;

module.exports = Project;
