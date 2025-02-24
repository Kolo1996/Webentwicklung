import express from 'express';
import {
    addScore,
    deleteScore,
    getScores
} from '../controller/scoreController.mjs';

const router = express.Router();

router.post('/scores/post', addScore);  // Punktestand hinzufügen
router.get('/scores/get/:match_id', getScores);  // Punktestand einer Partie abrufen
router.delete('/scores/delete/:match_id', deleteScore); // Punktestand einer Partie entfernen

export default router;
