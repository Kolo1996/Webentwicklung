import { dbPromise } from '../db.mjs';

// Punktestand hinzufügen
export const addScore = async (req, res) => {
  try {
    const { matchId, point1, point2 } = req.body;
    const db = await dbPromise;
    const result = await db.run(
      'INSERT INTO petanque_games_scores (matchId, point1, point2, timestamp) VALUES (?, ?, ?, datetime("now", "localtime"))',
      [matchId, point1, point2]
    );
    res.json({ id: result.lastID, message: 'Punktestand hinzugefügt' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Punktestände einer Partie abrufen
export const getScores = async (req, res) => {
  try {
    const { matchId } = req.params;
    const db = await dbPromise;
    const scores = await db.all(
      'SELECT * FROM petanque_games_scores WHERE matchId = ? ORDER BY timestamp ASC',
      [matchId]
    );
    res.json(scores);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Punktestand löschen
export const deleteScore = async (req, res) => {
  try {
    const { matchId } = req.params;
    const db = await dbPromise;
    await db.run('DELETE FROM petanque_games_scores WHERE matchId = ?', [matchId]);
    res.json({ message: 'Punktestand gelöscht' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
