import express from 'express';
import {
    addScore,
    getScoresByMatch
} from '../controller/scoreController.mjs';

const router = express.Router();

router.post('/scores/post', addScore);  // Punktestand hinzufügen
//router.get('/scores/get/:match_id', getScoresByMatch);  // Punktestand einer Partie abrufen

export default router;
