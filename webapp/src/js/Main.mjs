import { 
    initMap, 
    createCustomIcon, 
    loadMarkers, 
    setupMapEventListeners, 
    resizeMap, 
    deleteMarker, 
    startLocalGame
} from './mapHandler.mjs';

import {
    startGame 
} from './scoreHandler.mjs';

import {
    deleteFinishedMatch,
    showMatchDetails,
    loadPage
} from './matchHandler.mjs';

// Globale Variablen initialisieren
window.currentMatchId = null;
window.currentTeam1 = null;
window.currentTeam2 = null;
window.currentScore = { point1: 0, point2: 0 };
window.totalScore = { point1: 0, point2: 0};
window.deleteFinishedMatch = deleteFinishedMatch;
window.showMatchDetails = showMatchDetails;

// Server beenden
window.shutdownServer = function() {
    fetch('/shutdown', { method: 'POST' })
        .then(response => {
            if (response.ok) {
                alert("Server wurde beendet.");
                setTimeout(() => {
                    window.close();
                }, 100);
            } else {
                alert("Fehler beim Beenden des Servers.");
            }
        });
};

// Map anzeigen und Interaktionsmöglichkeiten mit Map aktivieren
document.getElementById('showMap').addEventListener('click', function () {
    const map = initMap();
    const newIcon = createCustomIcon();
    
    loadMarkers(map, newIcon);
    setupMapEventListeners(map, newIcon);
    resizeMap(map);
    
    window.addEventListener('resize', () => resizeMap(map));
    
    window.deleteMarker = (id) => deleteMarker(id, map);
    window.startLocalGame = startLocalGame;
});

// Beendete Partien anzeigen
document.getElementById('showTable').addEventListener('click', function () {
    loadPage(1);  // Initiale Seite laden (Seite 1)
});

// Neues Spiel starten 
document.getElementById('showGame').addEventListener('click', function () {
    startGame(); // Spiel starten
});
