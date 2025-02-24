import { dbPromise } from '../db.mjs';

// Partie erfassen (neue Partie erstellen)
export const createMatch = async (req, res) => {
    try {
        const { team1, team2, point1, point2, end_time, location_id } = req.body;
        const db = await dbPromise;
        const result = await db.run(
            'INSERT INTO petanque_games_finished (id, team1, team 2, point1, point2, end_time, location_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id, team1, team2,point1, point2, end_time, location_id]
        );
        res.json({ id: result.lastID, message: 'Partie erstellt' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Abgeschlossene Partien abrufen
export const getMatches = async (req, res) => {
    try {
        const db = await dbPromise;
        const matches = await db.all('SELECT * FROM petanque_games_finished');
        res.json(matches);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Partie löschen
export const deleteMatch = async (req, res) => {
    try {
        const { id } = req.params;
        const db = await dbPromise;
        await db.run('DELETE FROM petanque_games_finished WHERE id = ?', [id]);
        res.json({ message: 'Partie gelöscht' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
