import sqlite3 from 'sqlite3';
import { open } from 'sqlite3';

//Funktion zum öffnen der DB
export const dbPromis = open({
    filename: './server/src/database.sqlite',
    driver: sqlite3.Database
});