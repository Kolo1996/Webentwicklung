import { dbPromise } from '../db.mjs';

// Partie erfassen (neue Partie erstellen)
export const createMatch = async (req, res) => {
  try {
    const { id, team1, team2, point1, point2, locationId } = req.body;
    const db = await dbPromise;
    const result = await db.run(
      'INSERT INTO petanque_games_finished (id, team1, team2, point1, point2, locationId) VALUES (?, ?, ?, ?, ?, ?)',
      [id, team1, team2, point1, point2, locationId]
    );
    res.json({ id: result.lastID, message: 'Partie erstellt' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getMatches = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit; // Berechnung des Offset

    const db = await dbPromise;

    // Nur die Matches laden, die der aktuellen Seite entsprechen
    const matches = await db.all(
      'SELECT * FROM petanque_games_finished LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const count = await db.get('SELECT COUNT(*) AS count FROM petanque_games_finished');
    const totalMatches = count.count;
    const totalPages = Math.ceil(totalMatches / limit);

    if (matches.length === 0 && page > totalPages) {
      return res.json({
        message: 'Diese Seite enthält keine Matches.',
        matches: [],
        pagination: {
          totalMatches,
          totalPages,
          currentPage: totalPages,
          limit
        }
      });
    }

    res.json({
      matches: matches || [],
      pagination: {
        totalMatches,
        totalPages,
        currentPage: page,
        limit
      }
    });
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
