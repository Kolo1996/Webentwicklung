import express from 'express';
import {
    addParticipant,
    getParticipantsByMatch
} from '../controller/participantController.mjs';

const router = express.Router();

router.post('/participants/post', addParticipant); // Teilnehmer hinzufügen
//router.get('/participants/get/:match_id', getParticipantsByMatch); // Teilnehmer einer Partie abrufen

export default router;
