const express = require('express');
const upload = require('../middleware/upload.middleware');
const songController = require('../controllers/song.controller');

const router = express.Router();

/**
 * POST /api/songs/ -> Upload a song
 */
router.post("/", upload.single("song"), songController.uploadSong);

/**
 * GET /api/songs/ -> Get all songs
 */
router.get("/", songController.getAllSongs);

/**
 * GET /api/songs/mood/:mood -> Get songs filtered by mood
 */
router.get("/mood/:mood", songController.getSongsByMood);

module.exports = router;
