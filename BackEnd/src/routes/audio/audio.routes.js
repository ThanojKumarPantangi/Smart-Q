import { Router } from 'express';
import { streamAudioController,getSongDetailsController,decryptController } from '../../controllers/audio/audio.controller.js';
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import {validateMusicAccess} from "../../middlewares/validateMusicAccess.middleware.js"

const router = Router();

router.get("/details", 
    ...protect("PATIENT"),
    validateMusicAccess,
    getSongDetailsController
);

router.get("/stream", 
    ...protect("PATIENT"),
    validateMusicAccess,
    streamAudioController
);

router.get("/decrypt", 
    ...protect("PATIENT"),
    validateMusicAccess,
    decryptController
);

export default router;