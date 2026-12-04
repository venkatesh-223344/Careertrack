const mongoose = require("mongoose");

const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const skillSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Skill name is required"],
            trim: true,
            minlength: [1, "Skill name cannot be empty"],
            maxlength: [100, "Skill name must be at most 100 characters"]
        },
        level: {
            type: String,
            required: [true, "Skill level is required"],
            trim: true,
            enum: {
                values: SKILL_LEVELS,
                message: "Level must be one of: Beginner, Intermediate, Advanced"
            }
        },
        progress: {
            type: Number,
            required: [true, "Skill progress is required"],
            min: [0, "Progress must be at least 0"],
            max: [100, "Progress must be at most 100"]
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

skillSchema.index({ createdAt: -1 });
skillSchema.index({ name: 1 });

const Skill = mongoose.models.Skill || mongoose.model("Skill", skillSchema);
Skill.SKILL_LEVELS = SKILL_LEVELS;

module.exports = Skill;
