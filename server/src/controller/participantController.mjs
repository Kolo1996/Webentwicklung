import { dbPromise } from '../db.mjs';

// Spieler oder Team einer Partie hinzufügen
export const addParticipant = async (req, res) => {
    try {
        const { match_id, name } = req.body;
        const db = await dbPromise;
        const result = await db.run(
            'INSERT INTO petanque_games_participants (match_id, name) VALUES (?, ?)',
            [match_id, name]
        );
        res.json({ id: result.lastID, message: 'Teilnehmer hinzugefügt' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Teilnehmer einer Partie abrufen
export const getParticipants = async (req, res) => {
    try {
        const { match_id } = req.params;
        const db = await dbPromise;
        const participants = await db.all(
            'SELECT * FROM petanque_games_participants WHERE match_id = ?',
            [match_id]
        );
        res.json(participants);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Teilnehmer entfernen
export const deleteParticipant = async (req, res) => {
    try {
        const { id } = req.params;
        const db = await dbPromise;
        await db.run('DELETE FROM petanque_games_participants WHERE id = ?', [id]);
        res.json({ message: 'Teilnehmer gelöscht' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getParticipantsByMatch = async (req, res) => {
    try {
        const { matchId } = req.params;
        const db = await dbPromise;
        const participants = await db.all(
            'SELECT * FROM petanque_games_participants WHERE match_id = ?',
            [matchId]
        );
        res.json(participants);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
