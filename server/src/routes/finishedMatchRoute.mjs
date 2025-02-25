import express from 'express';
import {
    createMatch,
    getMatches,
    deleteMatch
} from '../controller/finishedMatchController.mjs';

const router = express.Router();

router.post('/finishedMatches/post', createMatch);  // Partie starten
router.get('/finishedMatches/get', getMatches);    // Alle Partien abrufen
router.delete('/finishedMatches/delete/:id', deleteMatch);  // Partie löschen

export default router;
