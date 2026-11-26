const songModel = require("../models/song.model");
const storageService = require("../services/storage.service");
const id3 = require("node-id3");

const uploadSong = async (req, res) => {
    try {
        const songFile = req.file || (req.files && (req.files.song?.[0] || req.files[0]));

        if (!songFile) {
            return res.status(400).json({
                error: "Song file is required. Please upload a file with key 'song' in form-data."
            });
        }

        // 1. Read metadata from audio file using node-id3 (safe check)
        let tags = {};
        try {
            tags = id3.read(songFile.buffer) || {};
        } catch (e) {
            console.warn("Could not read ID3 tags:", e.message);
        }

        // 2. Determine song title
        const title =
            req.body.title ||
            tags.title ||
            songFile.originalname.replace(/\.[^/.]+$/, "") ||
            "Untitled Song";

        // 3. Extract and upload cover image/poster if present in ID3 tags
        let posterUrl = "";
        if (tags && tags.image && tags.image.imageBuffer) {
            try {
                const posterUpload = await storageService.uploadFile({
                    buffer: tags.image.imageBuffer,
                    fileName: `${Date.now()}_poster.jpg`,
                    folder: "posters"
                });
                posterUrl = posterUpload.url;
            } catch (err) {
                console.warn("Poster upload failed:", err.message);
            }
        }

        // If no album art in MP3, check if posterurl was provided in request body
        if (!posterUrl && req.body.posterurl) {
            posterUrl = req.body.posterurl;
        }

        // Fallback default poster if none found (since posterurl is required in songSchema)
        if (!posterUrl) {
            posterUrl = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500";
        }

        // 4. Upload the song file to ImageKit
        const songUpload = await storageService.uploadFile({
            buffer: songFile.buffer,
            fileName: songFile.originalname || `song_${Date.now()}.mp3`,
            folder: "songs"
        });

        // 5. Determine mood (valid enum: "happy", "sad", "surprize")
        let mood = req.body.mood ? req.body.mood.toLowerCase() : "happy";
        if (mood === "surprise") mood = "surprize";
        if (!["happy", "sad", "surprize"].includes(mood)) {
            mood = "happy";
        }

        // 6. Save song document to MongoDB
        const song = await songModel.create({
            title,
            url: songUpload.url,
            posterurl: posterUrl,
            mood
        });

        // 7. Return success response with created song
        return res.status(201).json({
            message: "Song created successfully",
            song
        });
    } catch (error) {
        console.error("Upload song error:", error);
        return res.status(500).json({
            error: error.message || "Internal server error"
        });
    }
};

const getAllSongs = async (req, res) => {
    try {
        const songs = await songModel.find();
        return res.status(200).json({
            message: "Songs fetched successfully",
            songs
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const getSongsByMood = async (req, res) => {
    try {
        let mood = (req.params.mood || "").toLowerCase();
        if (mood === "surprise") mood = "surprize";
        const songs = await songModel.find({ mood });
        return res.status(200).json({
            message: `Songs for mood: ${mood}`,
            songs
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

module.exports = {
    uploadSong,
    getAllSongs,
    getSongsByMood
};
