import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

//Funktion zum öffnen der DB
export const dbPromise = open({
    filename: './server/src/database.sqlite',
    driver: sqlite3.Database
});