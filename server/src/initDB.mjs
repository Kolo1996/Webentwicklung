import sqlite3 from 'sqlite3';
import fs from 'fs';

const dbPath = './server/src/database.sqlite';

// Prüfen, ob die Datenbankdatei existiert
const dbExists = fs.existsSync(dbPath);

// Datenbank erstellen/öffnen
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Fehler beim Erstellen der Datenbank:', err.message);
  } else {
    console.log('Verbindung zur SQLite-Datenbank hergestellt.');
  }
});

// Prüfen, ob die Tabellen existieren
function checkTablesExist(callback) {
  db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='petanque_place'", (err, row) => {
    callback(!!row); // Falls die Tabelle existiert, wird row nicht null sein
  });
}

// Falls die Datei existiert, aber die Tabellen fehlen, erstelle sie
if (dbExists) {
  checkTablesExist((tablesExist) => {
    if (!tablesExist) {
      console.log('Datenbank-Datei existiert, aber keine Tabellen gefunden. Erstelle Tabellen...');
      initDatabase();
    } else {
      console.log('Datenbank und Tabellen bereits vorhanden.');
    }
  });
} else {
  console.log('Datenbank nicht gefunden, erstelle neue SQLite-Datei und Tabellen...');
  initDatabase();
}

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


    // Place -Tabelle ()
    db.run(
      `CREATE TABLE IF NOT EXISTS petanque_place (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        access TEXT NOT NULL, 
        type TEXT NOT NULL,
        fields INTEGER NOT NULL,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        notes TEXT NULL
      )`,
      (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle petanque_place:', err.message);
        } else {
          console.log('Tabelle "petanque_place" erfolgreich erstellt.');
        }
      }
    );
  
    // Running Matches - Tabelle ()
    db.run(
      `CREATE TABLE IF NOT EXISTS petanque_games_running(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team1 TEXT NOT NULL,
      team2 TEXT NOT NULL,
      location_id INTEGER NULL,  -- Optionaler Pétanque-Platz
      FOREIGN KEY (location_id) REFERENCES petanque_place(id)
  );
      )`,
      (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle petanque_games:', err.message);
        } else {
          console.log('Tabelle "petanque_games_running" erfolgreich erstellt.');
        }
      }
    );

    // Finished Matches - Tabelle
    db.run(
      `CREATE TABLE IF NOT EXISTS petanque_games_finished(
      id INTEGER PRIMARY KEY,
      team1 TEXT NOT NULL,
      team2 TEXT NOT NULL,
      point1 INTEGER NOT NULL,
      point2 INTEGER NOT NULL,
      location_id INTEGER NULL,  -- Optionaler Pétanque-Platz
      timestamp TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),  -- Wann die Punkte aktualisiert wurden
      FOREIGN KEY (location_id) REFERENCES petanque_place(id)
  );
      )`,
      (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle petanque_games:', err.message);
        } else {
          console.log('Tabelle "petanque_games_finished" erfolgreich erstellt.');
        }
      }
    );
  
  
    // Score-Tablle ()
    db.run(
      `CREATE TABLE IF NOT EXISTS petanque_games_scores(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER NOT NULL,  -- Referenz auf die Partie
      point1 INTEGER NOT NULL, -- Punktestand Team1
      point2 INTEGER NOT NULL,  -- Punktestand Team2
      timestamp TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),  -- Wann die Punkte aktualisiert wurden
      FOREIGN KEY (match_id) REFERENCES petanque_games_running(id)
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
  
}

