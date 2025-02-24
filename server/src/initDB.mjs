import sqlite3 from 'sqlite3';

// Datenbankpfad setzen
const dbPath = './server/src/database.sqlite';

// Datenbank erstellen/öffnen
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Fehler beim Erstellen der Datenbank:', err.message);
  } else {
    console.log('Verbindung zur SQLite-Datenbank hergestellt.');
  }
});

initDatabase();

export function closeDatabase() {
  db.close((err) => {
    if (err) {
      console.error('Fehler beim Schließen der Datenbank:', err.message);
    } else {
      console.log('Verbindung zur SQLite-Datenbank geschlossen.');
    }
  });
}

export function initDatabase(){
    // Tabellen erstellen
db.serialize(() => {
    // Petanque Platz -Tabelle ()
    db.run(
      `CREATE TABLE IF NOT EXISTS petanque_place (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        access TEXT NOT NULL, 
        type TEXT NOT NULL,
        fields INTEGER NOT NULL,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        notes TEXT NOT NULL
      )`,
      (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle petanque_place:', err.message);
        } else {
          console.log('Tabelle "petanque_place" erfolgreich erstellt.');
        }
      }
    );
  
    // Petanque Partie-Tabelle ()
    db.run(
      `CREATE TABLE IF NOT EXISTS petanque_games(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      end_time TEXT NOT NULL,  -- Ende der Partie im Format 'YYYY-MM-DD HH:MM:SS'
      location_id INTEGER NULL,  -- Optionaler Pétanque-Platz
      FOREIGN KEY (location_id) REFERENCES locations(id)
  );
      )`,
      (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle petanque_games:', err.message);
        } else {
          console.log('Tabelle "petanque_games" erfolgreich erstellt.');
        }
      }
    );
  
    // Spieler-Tabelle ()
    db.run(
      `CREATE TABLE IF NOT EXISTS petanque_games_participants(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER NOT NULL,  -- Zur Referenz auf die Partie
      name TEXT NOT NULL,  -- Name des Spielers oder Teams
      FOREIGN KEY (match_id) REFERENCES matches(id)
  );
      )`,
      (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle petanque_games_participants:', err.message);
        } else {
          console.log('Tabelle "petanque_games_participants" erfolgreich erstellt.');
        }
      }
    );
  
    // Score-Tablle ()
    db.run(
      `CREATE TABLE IF NOT EXISTS petanque_games_scores(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER NOT NULL,  -- Referenz auf die Partie
      participant_id INTEGER NOT NULL,  -- Referenz auf Spieler/Team
      points INTEGER NOT NULL,  -- Punktestand zu einem bestimmten Zeitpunkt
      timestamp TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),  -- Wann die Punkte aktualisiert wurden
      FOREIGN KEY (match_id) REFERENCES matches(id),
      FOREIGN KEY (participant_id) REFERENCES participants(id)
  );
      )`,
      (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle petanque_games_scores:', err.message);
        } else {
          console.log('Tabelle "petanque_games_score" erfolgreich erstellt.');
        }
      }
    );
  
  
  });
  
  // Verbindung schließen
  /*db.close((err) => {
    if (err) {
      console.error('Fehler beim Schließen der Datenbank:', err.message);
    } else {
      console.log('Verbindung zur SQLite-Datenbank geschlossen.');
    }
  });*/

}

