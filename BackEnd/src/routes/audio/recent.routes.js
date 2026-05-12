import { Router } from 'express';
import {
  addRecentSong,
  getRecentSongs,
} from '../../controllers/audio/recent.controller.js';
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import {validateMusicAccess} from "../../middlewares/validateMusicAccess.middleware.js"

const router = Router();

router.post('/',...protect("PATIENT"),validateMusicAccess, addRecentSong);
router.get('/',...protect("PATIENT"),validateMusicAccess, getRecentSongs);

export default router;