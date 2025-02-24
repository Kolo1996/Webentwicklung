import express from 'express';
import {
    createMatch,
    getMatches,
    deleteMatch
} from '../controller/runningMatchController.mjs';

const router = express.Router();

router.post('/runningMatches/post', createMatch);  // Partie starten
router.get('/runningMatches/get', getMatches);    // Alle Partien abrufen
router.delete('/runningMatches/delete/:id', deleteMatch);  // Partie löschen


export default router;
