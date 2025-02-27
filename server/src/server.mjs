import express from 'express';
import path from 'path';
import fs from 'fs';
import { initDatabase, closeDatabase } from './initDB.mjs'
import placeRoute from './routes/placeRoute.mjs';
import runningMatchRoute from './routes/runningMatchRoute.mjs';
import finishedMatchRoute from './routes/finishedMatchRoute.mjs';
import scoreRoute from './routes/scoreRoute.mjs';

const server = express();
const PORT = process.argv[2];
const dbPath = './server/src/database.sqlite';

//Check ob Datenbank existiert, sonst erstelle Datenbank
if(!fs.existsSync(dbPath)) {
  console.log('Datenbank nicht gefunden, erstelle neue SQLite-Datei.');
  initDatabase();
} else {
  console.log('Datenbank vorhanden.');
}

server.use(express.json());
server.use(express.static(path.join('webapp', 'dist')));

//API-Routen
server.use('/apiRunningMatchRoute', runningMatchRoute);
server.use('/apiFinishedMatchRoute', finishedMatchRoute);
server.use('/apiPlaceRoute', placeRoute);
server.use('/apiScoreRoute', scoreRoute);


server.get('/shutdown', (request, response) => {
  response.send('Server wird heruntergefahren.');
  setTimeout(() => {
    console.log('Datenbank wird geschlossen.');
    closeDatabase();
    console.log('Server wird gestoppt.');
    process.exit(0);
  }, 100);
});


server.use(function (request, response) {
  response.status(404);
  response.type('text').send('404 - nicht gefunden');
});

process.on('SIGINT', () => {
  server.close(() => {
    console.log('Server wird heruntergefahren.');
    closeDatabase();
  });
});

server.listen(PORT);
console.log('Listening on Port ' + PORT);
