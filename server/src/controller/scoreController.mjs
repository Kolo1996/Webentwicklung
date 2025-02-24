import { dbPromise } from '../db.mjs';

// Punktestand hinzufügen
export const addScore = async (req, res) => {
    try {
        const { match_id, participant_id, points } = req.body;
        const db = await dbPromise;
        const result = await db.run(
            'INSERT INTO petanque_games_scores (match_id, participant_id, points, timestamp) VALUES (?, ?, ?, datetime("now", "localtime"))',
            [match_id, participant_id, points]
        );
        res.json({ id: result.lastID, message: 'Punktestand hinzugefügt' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Punktestände einer Partie abrufen
export const getScores = async (req, res) => {
    try {
        const { match_id } = req.params;
        const db = await dbPromise;
        const scores = await db.all(
            'SELECT * FROM petanque_games_scores WHERE match_id = ? ORDER BY timestamp ASC',
            [match_id]
        );
        res.json(scores);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Punktestand löschen
export const deleteScore = async (req, res) => {
    try {
        const { id } = req.params;
        const db = await dbPromise;
        await db.run('DELETE FROM petanque_games_scores WHERE id = ?', [id]);
        res.json({ message: 'Punktestand gelöscht' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getScoresByMatch = async (req, res) => {
    try {
        const { matchId } = req.params;
        const db = await dbPromise;
        const scores = await db.all(
            'SELECT * FROM petanque_games_scores WHERE match_id = ? ORDER BY timestamp ASC',
            [matchId]
        );
        res.json(scores);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
