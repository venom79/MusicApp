import express from "express";
import { addSong, getSongs, getSongById, deleteSong } from "../controllers/song.js";
import { upload } from "../middlewares/upload.js";

const router = express.Router();

// Routes

// Add a song (upload audio + optional cover image)
router.post(
  "/",
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  addSong
);

router.get("/", getSongs);        //get all songs
router.get("/:id", getSongById);  //get a selected song
router.delete("/:id", deleteSong);//delete a selected song

export default router;
