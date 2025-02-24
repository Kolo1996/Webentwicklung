import express from 'express';
import {
    addScore,
    getScoresByMatch
} from '../controller/scoreController.mjs';

const router = express.Router();

router.post('/scores', addScore);  // Punktestand hinzufügen
//router.get('/scores/:match_id', getScoresByMatch);  // Punktestand einer Partie abrufen

export default router;
