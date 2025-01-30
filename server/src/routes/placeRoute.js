import express from 'express';
import {
    createPlace,
    getPlaces,
    updatePlace,
    deletePlace
} from '../controller/placeController.js';

const router = express.Router();

router.post('/places', createPlace);  // Platz hinzufügen
router.get('/places', getPlaces);     // Alle Plätze abrufen
router.put('/places/:id', updatePlace); // Platz bearbeiten
router.delete('/places/:id', deletePlace); // Platz löschen

export default router;
