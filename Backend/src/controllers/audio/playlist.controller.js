import User from '../../models/user.model.js';
import Playlist from "../../models/Playlist.model.js";
import { MAX_PLAYLIST_ITEMS } from '../../config/constants.js';
import {mapSongData} from "../../utils/mapSongData.js";

export async function addPlaylistSong(req, res) {
  try {
    const userId = req.user.id;

    const songData = mapSongData(req.body);

    if(songData?.message.includes("Missing")){
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }
    const songId=songData?.songId
    // Check duplicate
    const existingSong = await Playlist.findOne({ userId, songId });

    if (existingSong) {
      return res.status(409).json({
        success: false,
        message: "Song already in playlist",
      });
    }

    //Check playlist size
    const count = await Playlist.countDocuments({ userId });

    if (count >= MAX_PLAYLIST_ITEMS) {
      return res.status(403).json({
        success: false,
        message: "Playlist limit reached",
        code: "PLAYLIST_FULL",
        maxLimit: MAX_PLAYLIST_ITEMS,
      });
    }

    // Add song
    const newSong = await Playlist.create({
      ...songData,

      userId: userId,
      addedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Song added to playlist",
      data: newSong,
    });

  } catch (error) {
    console.error("Add Playlist Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

export async function getPlaylistSongs(req, res) {
  try {
    const userId = req.user.id;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const skip = (page - 1) * limit;

    const songs = await Playlist.find({ userId })
      .sort({ addedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Playlist.countDocuments({ userId });

    const formatted = songs.map(song => song.toObject());
    
    return res.status(200).json({
      success: true,
      page,
      total,
      totalPages: Math.ceil(total / limit),
      playlist: formatted,
    });

  } catch (error) {
    console.error("Get Playlist Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

export async function removePlaylistSong(req, res) {
  try {
    const userId = req.user.id;
    const { songId } = req.params;

    if (!songId) {
      return res.status(400).json({
        success: false,
        message: "Song ID is required",
      });
    }

    const deletedSong = await Playlist.findOneAndDelete({
      userId,
      songId,
    });

    if (!deletedSong) {
      return res.status(404).json({
        success: false,
        message: "Song not found in playlist",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Song removed from playlist",
      data: deletedSong,
    });

  } catch (error) {
    console.error("Remove Playlist Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}