import { streamAudioService,getSongDetailsService,decryptUrlService } from "../../services/audio/audio.service.js";
import axios from "axios";

export const streamAudioController = async (req, res) => {
  try {
    const { url } = req.query;
    const range = req.headers.range;

    const response = await streamAudioService(url, range);

    //CORS FIX (ADD THIS)
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Range");
    res.setHeader(
      "Access-Control-Expose-Headers",
      "Content-Length, Content-Range, Accept-Ranges"
    );

    // Preserve correct status
    res.status(response.status);

    // FORCE correct content type (IMPORTANT)
    res.setHeader("Content-Type", "audio/mpeg");

    // Forward headers safely
    if (response.headers["content-length"]) {
      res.setHeader("Content-Length", response.headers["content-length"]);
    }

    if (response.headers["content-range"]) {
      res.setHeader("Content-Range", response.headers["content-range"]);
    }

    res.setHeader(
      "Accept-Ranges",
      response.headers["accept-ranges"] || "bytes"
    );

    // Pipe stream
    response.data.pipe(res);

  } catch (err) {
    console.error("Streaming error:", err.message);

    res.status(err.status || 500).json({
      error: err.message || "Streaming failed",
    });
  }
};

export const getSongDetailsController = async (req, res) => {
  try {
    const { premtoken, songId } = req.query;

    // Validation
    if (!songId || !premtoken) {
      return res.status(400).json({
        success: false,
        error: "Missing songId or premtoken",
      });
    }

    // Make sure order matches your service
    const result = await getSongDetailsService(songId, premtoken);

    return res.status(200).json({
      success: true,
      ...result, // includes { source, data }
    });

  } catch (err) {
    console.error("Get Song Details Error:", err.message);

    return res.status(err.status || 500).json({
      success: false,
      error: err.message || "Song fetch failed",
    });
  }
};

export const decryptController = async (req, res) => {
  try {
    const { url, bitrate} = req.query;

    const result = await decryptUrlService(url,bitrate);

    res.json(result);

  } catch (err) {

    res.status(err.status || 500).json({
      error: err.message || "Auth failed",
      ...(err.raw && { raw: err.raw }), // optional debug
    });
  }
};