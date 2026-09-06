const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
    name: String,
    description: String,
    technology: String,
    status: String
});

module.exports = mongoose.model("Project", projectSchema);