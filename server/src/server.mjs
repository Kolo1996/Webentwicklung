import express from 'express';
import path from 'path';
import { MongoClient } from 'mongodb';

const server = express();
const PORT = process.argv[2];
//const MongoClient = require('mongodb').MongoClient;
//const mdbURL = "mongodb://localhost:27017/mdb"

server.use(express.static(path.join('webapp', 'dist')));

server.get('/123', (request, response) => {
    response.send('Hello, World!');
});
  
server.get('/abc', (request, response) => {
    response.send('Bye, World!');
});
  
server.use(function (request, response) {
    response.status(404);
    response.type('text').send('404 - Not found');
});
/*
MongoClient.connect(mdbURL, function (err, client)
{
    if(err) throw err;
    var dbo;

    var nameObj = [
        { name: 'John', geschlecht: 'm'},
        { name: 'Jonas', geschlecht: 'm'},
        { name: 'Jo', geschlecht: 'm'},
        { name: 'Johanna', geschlecht: 'w'},
        { name: 'Joe', geschlecht: 'm'},
        { name: 'Joever', geschlecht: 'm'},
      ];

    dbo = client.db('mdb');
    dbo.collection("names").insertMany(nameObj, function(err, response)
    {
        if(err) throw err;
        console.log('Eingefügt: ' + response.insertedCount);
        db.close();
    })
});*/
  
server.listen(PORT);
console.log('Listening on Port ' + PORT);