import { Router } from 'express';
import {
  addPlaylistSong,
  getPlaylistSongs,
  removePlaylistSong,
} from '../../controllers/audio/playlist.controller.js';
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import {validateMusicAccess} from "../../middlewares/validateMusicAccess.middleware.js"

const router = Router();

router.post('/', 
  ...protect("PATIENT"),
  validateMusicAccess,
  addPlaylistSong
);

router.get('/', 
  ...protect("PATIENT"),
  validateMusicAccess,
  getPlaylistSongs
);  

router.delete('/:songId', 
  ...protect("PATIENT"),
  validateMusicAccess,
  removePlaylistSong
);

export default router;