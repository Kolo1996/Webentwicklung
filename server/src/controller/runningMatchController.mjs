import { dbPromise } from '../db.mjs';

// Partie erfassen (neue Partie erstellen)
export const createMatch = async (req, res) => {
    try {
        const { team1, team2, location_id } = req.body;
        const db = await dbPromise;
        const result = await db.run(
            'INSERT INTO petanque_games_running (team1, team2, location_id) VALUES (?, ?, ?)',
            [team1, team2, location_id]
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
        const matches = await db.all('SELECT * FROM petanque_games_running');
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
        await db.run('DELETE FROM petanque_games_running WHERE id = ?', [id]);
        res.json({ message: 'Partie gelöscht' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
