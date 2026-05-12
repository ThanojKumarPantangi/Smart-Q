import User from '../../models/user.model.js';
import Recent from '../../models/Recent.model.js';
import { MAX_RECENTLY_PLAYED } from "../../config/constants.js";
import {mapSongData} from "../../utils/mapSongData.js";

// Add / Update Recent Song
export async function addRecentSong(req, res) {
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

    // Check if already exists
    const existing = await Recent.findOne({ userId, songId });

    if (existing) {
      // Move to top (update timestamp)
      existing.playedAt = new Date();
      await existing.save();

      return res.status(200).json({
        success: true,
        message: "Recent updated",
        data: existing,
      });
    }

    // Check size limit
    const count = await Recent.countDocuments({ userId });

    if (count >= MAX_RECENTLY_PLAYED) {
      // Remove oldest song
      const oldest = await Recent.findOne({ userId })
        .sort({ playedAt: 1 });

      if (oldest) {
        await Recent.deleteOne({ _id: oldest._id });
      }
    }

    // Add new song
    const newRecent = await Recent.create({
      ...songData,
      userId: userId,
      playedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Added to recent",
      data: newRecent,
    });

  } catch (error) {
    console.error("Add Recent Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}

// Get Recent Songs
export async function getRecentSongs(req, res) {
  try {
    const userId = req.user.id;

    const songs = await Recent.find({ userId })
      .sort({ playedAt: -1 }) 
      .limit(MAX_RECENTLY_PLAYED);

    const formatted = songs.map(song => song.toObject());

    return res.status(200).json({
      success: true,
      count: formatted.length,
      recent: formatted,
    });

  } catch (error) {
    console.error("Get Recent Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}