const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const Skill = require("./models/skill");
const Project = require("./models/project");

const app = express();

app.use(cors());
app.use(express.json());


// Home route
app.get("/", (req, res) => {
    res.send("CareerTrack Backend is running!");
});


// ==================== SKILLS ====================

// Add skill
app.post("/api/skills", async (req, res) => {
    try {
        const skill = new Skill(req.body);

        const savedSkill = await skill.save();

        res.json(savedSkill);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// Get all skills
app.get("/api/skills", async (req, res) => {
    try {
        const skills = await Skill.find();

        res.json(skills);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// Delete skill
app.delete("/api/skills/:id", async (req, res) => {
    try {
        await Skill.findByIdAndDelete(req.params.id);

        res.json({
            message: "Skill deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// Update skill
app.put("/api/skills/:id", async (req, res) => {
    try {
        const updatedSkill = await Skill.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedSkill);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// ==================== PROJECTS ====================

// Add project
app.post("/api/projects", async (req, res) => {
    try {
        const project = new Project(req.body);

        const savedProject = await project.save();

        res.json(savedProject);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// Get all projects
app.get("/api/projects", async (req, res) => {
    try {
        const projects = await Project.find();

        res.json(projects);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// Delete project
app.delete("/api/projects/:id", async (req, res) => {
    try {
        await Project.findByIdAndDelete(req.params.id);

        res.json({
            message: "Project deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// Update project
app.put("/api/projects/:id", async (req, res) => {
    try {
        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedProject);
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});


// ==================== DATABASE ====================

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected!");

        app.listen(5000, () => {
            console.log("Server running on http://localhost:5000");
        });
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error.message);
    });