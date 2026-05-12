import { Router } from 'express';
import axios from 'axios';
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import {validateMusicAccess} from "../../middlewares/validateMusicAccess.middleware.js"

const router = Router();

import { COMMON, HEADERS,parseResponse } from "../../config/constants.js";

const BASE = process.env.BASE_URL;

router.get('/', ...protect("PATIENT"),validateMusicAccess,async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: "Missing query" });

    const response = await axios.get(BASE, {
      params: {
        ...COMMON,
        __call: "search.getResults",
        q,
      },
      headers: HEADERS,
    });

    const data = parseResponse(response.data);

    res.json(data.results || data);
  } catch (err) {
    res.status(500).json({ error: "Search failed" });
  }
});

export default router;