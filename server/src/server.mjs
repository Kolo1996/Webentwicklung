import express from 'express';
import path from 'path';

//DEBUG
import { fileURLToPath } from 'url'; 
import { dirname } from 'path'; 
const __filename = fileURLToPath(import.meta.url); 
const __dirname = dirname(__filename);


const server = express();
const PORT = process.argv[2];

server.use(express.static(path.join('webapp', 'dist')));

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

//DEBUG
server.get('/current-path', (request, response) => { response.send(`Current directory: ${__dirname}`); });

server.use(function (request, response) {
  response.status(404);
  response.type('text').send('404 - Not found');
});

server.listen(PORT);
console.log('Listening on Port ' + PORT);
console.log(`Current directory: ${__dirname}`);