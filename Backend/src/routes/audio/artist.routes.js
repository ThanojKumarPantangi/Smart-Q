import express from "express";
import { getArtistDetails } from "../../controllers/audio/artist.controller.js";
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import {validateMusicAccess} from "../../middlewares/validateMusicAccess.middleware.js"

const router = express.Router();

// GET artist by token
router.get("/:token", 
    ...protect("PATIENT"),
    validateMusicAccess,
    getArtistDetails
);

export default router;