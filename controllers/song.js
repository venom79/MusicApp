import cloudinary from "../config/cloudinary.js";
import Song from "../models/Song.js";

// Add a new song
export const addSong = async (req, res) => {
  try {
    let { title, artist, album, genre, releaseDate } = req.body;

    if (!title || !artist) {
      return res.status(400).json({ message: "Title and artist are required" });
    }

    // Ensure artist is always an array
    if (typeof artist === "string") {   
      try {
        artist = JSON.parse(artist);
      } catch {
        artist = [artist];
      }
    }

    // Uploaded files (already uploaded to Cloudinary via multer-storage-cloudinary)
    const audioFile = req.files?.audio ? req.files.audio[0] : null;
    const coverFile = req.files?.cover ? req.files.cover[0] : null;

    if (!audioFile) {
      return res.status(400).json({ message: "Audio file is required" });
    }

    // Get Cloudinary info from multer
    const audioUrl = audioFile.path;
    const audioPublicId = audioFile.filename;

    let coverUrl = null;
    let coverPublicId = null;
    if (coverFile) {
      coverUrl = coverFile.path;
      coverPublicId = coverFile.filename;
    }

    // Cloudinary returns duration only if we explicitly set resource_type: "video" in multer-storage-cloudinary
    // So we can fetch the file metadata from Cloudinary to get duration
    const audioMetadata = await cloudinary.api.resource(audioPublicId, {
      resource_type: "video",
    });

    let duration = null;
    if (audioMetadata.duration) {
      const totalSeconds = Math.floor(audioMetadata.duration);
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      duration = `${minutes}:${seconds.toString().padStart(2, "0")}`;
    }

    // Create song in DB
    const song = await Song.create({
      title,
      artist,
      album,
      genre,
      releaseDate,
      duration,
      audioUrl,
      audioPublicId,
      coverImageUrl: coverUrl,
      coverPublicId,
    });

    res.status(201).json({ message: "Song uploaded successfully", song });
  } catch (error) {
    console.error("Error uploading song:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all songs
export const getSongs = async (req, res) => {
  try {
    const songs = await Song.findAll();
    res.status(200).json(songs);
  } catch (error) {
    console.error("Error fetching songs:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get song by ID
export const getSongById = async (req, res) => {
  try {
    const { id } = req.params;
    const song = await Song.findByPk(id);

    if (!song) {
      return res.status(404).json({ message: "Song not found" });
    }

    res.status(200).json(song);
  } catch (error) {
    console.error("Error fetching song:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete song
export const deleteSong = async (req, res) => {
  try {
    const { id } = req.params;
    const song = await Song.findByPk(id);

    if (!song) {
      return res.status(404).json({ message: "Song not found" });
    }

    // Delete song audio from Cloudinary
    if (song.audioPublicId) {
      await cloudinary.uploader.destroy(song.audioPublicId, {
        resource_type: "video", // audio files are treated as "video"
      });
    }

    // Delete cover image from Cloudinary
    if (song.coverPublicId) {
      await cloudinary.uploader.destroy(song.coverPublicId, {
        resource_type: "image",
      });
    }

    // Delete song from database
    await song.destroy();

    res.status(200).json({ message: "Song deleted successfully" });
  } catch (error) {
    console.error("Error deleting song:", error);
    res.status(500).json({ message: "Server error" });
  }
};
