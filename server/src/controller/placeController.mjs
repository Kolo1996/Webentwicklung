import { dbPromise } from '../db.mjs';

// Pétanque-Platz erstellen
export const createPlace = async (req, res) => {
    try {
        const { name, access, type, fields, lat, lng, notes } = req.body;
        const db = await dbPromise;
        const result = await db.run(
            'INSERT INTO petanque_place (name, access, type, fields, lat, lng, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, access, type, fields, lat, lng, notes]
        );
        res.json({ id: result.lastID, message: 'Platz erstellt' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Alle Pétanque-Plätze abrufen
export const getPlaces = async (req, res) => {
    try {
        const db = await dbPromise;
        const places = await db.all('SELECT * FROM petanque_place');
        res.json(places);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Pétanque-Platz aktualisieren
export const updatePlace = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, access, type, fields, lat, lng, notes } = req.body;
        const db = await dbPromise;
        await db.run(
            'UPDATE petanque_place SET name = ?, access = ?, type = ?, fields = ?, lat = ?, lng = ?, notes = ? WHERE id = ?',
            [name, access, type, fields, lat, lng, notes, id]
        );
        res.json({ message: 'Platz aktualisiert' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Pétanque-Platz anhand einer Id suchen
export const getPlacesById = async (req, res) => {
    try {
        const { id } = req.params;
        const db = await dbPromise;
        const places = await db.all('SELECT * FROM petanque_place WHERE id = ?', [id]);
        res.json(places);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Pétanque-Platz löschen
export const deletePlace = async (req, res) => {
    try {
        const { id } = req.params;
        const db = await dbPromise;
        await db.run('DELETE FROM petanque_place WHERE id = ?', [id]);
        res.json({ message: 'Platz gelöscht' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

