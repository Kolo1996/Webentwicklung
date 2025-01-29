import sqlite3 from 'sqlite3';
import { open } from 'sqlite3';

//Funktion zum öffnen der DB
export const dbPromis = open({
    filename: './petanque.db',
    driver: sqlite3.Database
});