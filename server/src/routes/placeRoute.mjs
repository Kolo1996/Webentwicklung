import express from 'express';
import {
    createPlace,
    getPlaces,
    updatePlace,
    deletePlace,
    getPlacesById
} from '../controller/placeController.mjs';

const router = express.Router();

router.post('/places/post', createPlace);  // Platz hinzufügen
router.get('/places/get', getPlaces);     // Alle Plätze abrufen
router.put('/places/put/:id', updatePlace); // Platz bearbeiten
router.delete('/places/delete/:id', deletePlace); // Platz löschen
router.post('/places/postID/:id', getPlacesById) // Einen Platz anhand einer Id abrufen

export default router;
