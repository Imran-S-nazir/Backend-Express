const mongoose = require("mongoose")

const assignmentSchema = new mongoose.Schema({
    title:{
        type: String,
        required: true
    },
    questions:{
        type: String,
        required: true,
        unique: true
    },
    options:{
        type: String,
        length: 4
    },
    CreatedAt:{
        type: Date,
        required: true
    },
    LastDate:{
        type: Date,
        required: true
    }

});

const Assignment = mongoose.model("Assigment", assignmentSchema);

module.exports = Assignment;