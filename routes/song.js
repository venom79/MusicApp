import express from "express";
import { addSong, getSongs, getSongById, deleteSong, getUserLikedSongs, unlikeSong, likeSong } from "../controllers/song.js";
import { upload } from "../middlewares/upload.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

// Routes

// Add a song (upload audio + optional cover image)
router.post(
  "/", isAuthenticated,
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  addSong
);

router.get("/", getSongs);        //get all songs
router.get("/:id", getSongById);  //get a selected song
router.delete("/:id", deleteSong);//delete a selected song

// Like a song
router.post("/:id/like", isAuthenticated, likeSong);

// Unlike a song
router.delete("/:id/like", isAuthenticated, unlikeSong);

// Get all liked songs of the logged-in user
router.get("/liked/me", isAuthenticated, getUserLikedSongs);

export default router;
