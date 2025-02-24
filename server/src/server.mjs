import express from 'express';
import path from 'path';
import fs from 'fs';
import { dbPromise } from './db.mjs';
import { initDatabase } from './initDB.mjs'
import placeRoute from './routes/placeRoute.mjs';
import runningMatchRoute from './routes/runningMatchRoute.mjs';
import finishedMatchRoute from './routes/finishedMatchRoute.mjs';
import scoreRoute from './routes/scoreRoute.mjs';

const server = express();
const PORT = process.argv[2];
const dbPath = './server/src/database.sqlite';

//Check ob Datenbank existiert, sonst erstelle Datenbank
if(!fs.existsSync(dbPath)) {
  console.log('Datenbank nicht gefunden erstelle neue SQLite-Datei');
  initDatabase();
} else {
  console.log('Datenbank vorhanden');
}

server.use(express.json());
server.use(express.static(path.join('webapp', 'dist')));

//API-Routen
server.use('/apiRunningMatchRoute', runningMatchRoute);
server.use('/apiFinishedMatchRoute', finishedMatchRoute);
server.use('/apiPlaceRoute', placeRoute);
server.use('/apiScoreRoute', scoreRoute);

server.get('/123', (request, response) => {
  response.send('Hello, World!');
});

server.get('/abc', (request, response) => {
  response.send('Bye, World!');
});

server.post('/shutdown', (request, response) => {
  response.send('Server wird beendet!');
  process.exit();
});

server.use(function (request, response) {
  response.status(404);
  response.type('text').send('404 - Not found ()');
});

process.on('SIGINT', () => {
  server.close(() => {
    console.log('Server wird heruntergefahren');
    closeDatabase();
  });
});

server.listen(PORT);
console.log('Listening on Port ' + PORT);



// Funktion zur Datenbank-Initialisierung, falls im build process Tabellen nicht erstellt wurden
/*function initDatabase() {
  const tempDb = new sqlite3.Database(dbPath, (err) => {
    if (err) {
      console.error('Fehler beim Erstellen der Datenbank:', err.message);
    } else {
      console.log('Neue SQLite-Datenbank erstellt.');
    }
  });

  // Tabelle erstellen, falls nicht vorhanden
  tempDb.serialize(() => {
    
    //erstelle erste Tabelle
    tempDb.run(
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL
      )`,
      (err) => {
        if (err) {
          console.error('Fehler beim Erstellen der Tabelle:', err.message);
        } else {
          console.log('Tabelle "users" erfolgreich erstellt.');
        }
      }
    );

    //erstelle zweite Tabelle
  });

  tempDb.close();
}*/
