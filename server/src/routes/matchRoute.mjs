import express from 'express';
import {
    createMatch,
    getMatches,
    deleteMatch
} from '../controller/matchController.mjs';

const router = express.Router();

router.post('/matches', createMatch);  // Partie starten
router.get('/matches', getMatches);    // Alle Partien abrufen
router.delete('/matches/:id', deleteMatch);  // Partie löschen

export default router;
