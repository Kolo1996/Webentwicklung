import express from 'express';
import {
    createMatch,
    getMatches,
    deleteMatch
} from '../controller/matchController.mjs';

const router = express.Router();

router.post('/matches/post', createMatch);  // Partie starten
router.get('/matches/get', getMatches);    // Alle Partien abrufen
router.delete('/matches/delete/:id', deleteMatch);  // Partie löschen

export default router;
