
const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true
    },
    posterurl: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    mood: {
        type: String,
        enum: {
            values: [ "happy", "sad", "surprize"],
            message: 'enum this is'
        }
    }
});

const songModel = mongoose.model('Song', songSchema);

module.exports = songModel;
