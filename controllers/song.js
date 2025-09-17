import cloudinary from "../config/cloudinary.js";
import { Song, User, LikedSong } from "../models/associations.js";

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

    // Uploaded files
    const audioFile = req.files?.audio ? req.files.audio[0] : null;
    const coverFile = req.files?.cover ? req.files.cover[0] : null;

    if (!audioFile) return res.status(400).json({ message: "Audio file is required" });

    const audioUrl = audioFile.path;
    const audioPublicId = audioFile.filename;

    let coverUrl = null;
    let coverPublicId = null;
    if (coverFile) {
      coverUrl = coverFile.path;
      coverPublicId = coverFile.filename;
    }

    // Fetch duration from Cloudinary
    const audioMetadata = await cloudinary.api.resource(audioPublicId, { resource_type: "video" });

    let duration = null;
    if (audioMetadata.duration) {
      const totalSeconds = Math.floor(audioMetadata.duration);
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      duration = `${minutes}:${seconds.toString().padStart(2, "0")}`;
    }

    // Create song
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
    const userId = req.user?.id; // optional if user is logged in
    const songs = await Song.findAll({
      include: userId ? [{ model: User, as: "Likers", where: { id: userId }, required: false }] : [],
    });

    const formatted = songs.map((song) => ({
      ...song.toJSON(),
      likedByUser: song.Likers?.length > 0 || false,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    console.error("Error fetching songs:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get song by ID
export const getSongById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const song = await Song.findByPk(id, {
      include: userId ? [{ model: User, as: "Likers", where: { id: userId }, required: false }] : [],
    });

    if (!song) return res.status(404).json({ message: "Song not found" });

    res.status(200).json({
      ...song.toJSON(),
      likedByUser: song.Likers?.length > 0 || false,
    });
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

    if (!song) return res.status(404).json({ message: "Song not found" });

    if (song.audioPublicId) {
      await cloudinary.uploader.destroy(song.audioPublicId, { resource_type: "video" });
    }
    if (song.coverPublicId) {
      await cloudinary.uploader.destroy(song.coverPublicId, { resource_type: "image" });
    }

    await song.destroy();
    res.status(200).json({ message: "Song deleted successfully" });
  } catch (error) {
    console.error("Error deleting song:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Like a song
export const likeSong = async (req, res) => {
  try {
    const userId = req.user.id;
    const songId = req.params.id;

    const song = await Song.findByPk(songId);
    const user = await User.findByPk(userId);

    if (!song) return res.status(404).json({ message: "Song not found" });

    const alreadyLiked = await LikedSong.findOne({ where: { userId, songId } });
    if (alreadyLiked) return res.status(400).json({ message: "Song already liked" });

    await user.addLikedSong(song);
    song.likesCount += 1;
    await song.save();

    res.json({ message: "Song liked successfully", data: { songId, likesCount: song.likesCount } });
  } catch (error) {
    console.error("Error liking song:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Unlike a song
export const unlikeSong = async (req, res) => {
  try {
    const userId = req.user.id;
    const songId = req.params.id;

    const song = await Song.findByPk(songId);
    const user = await User.findByPk(userId);

    if (!song) return res.status(404).json({ message: "Song not found" });

    const likedEntry = await LikedSong.findOne({ where: { userId, songId } });
    if (!likedEntry) return res.status(400).json({ message: "Song not liked yet" });

    await user.removeLikedSong(song);
    if (song.likesCount > 0) song.likesCount -= 1;
    await song.save();

    res.json({ message: "Song unliked successfully", data: { songId, likesCount: song.likesCount } });
  } catch (error) {
    console.error("Error unliking song:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all liked songs of logged-in user
export const getUserLikedSongs = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId, {
      include: [{ model: Song, as: "LikedSongs" }],
    });

    res.json({ message: "success", data: user.LikedSongs });
  } catch (error) {
    console.error("Error fetching liked songs:", error);
    res.status(500).json({ message: "Server error" });
  }
};
