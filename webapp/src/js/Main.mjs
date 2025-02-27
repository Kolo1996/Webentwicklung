import {
  initMap,
  createCustomIcon,
  loadMarkers,
  setupMapEventListeners,
  resizeMap,
  deleteMarker,
  editMarker,
  saveEditedMarker,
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
window.totalScore = { point1: 0, point2: 0 };
window.deleteFinishedMatch = deleteFinishedMatch;
window.showMatchDetails = showMatchDetails;

// Map anzeigen und Interaktionsmöglichkeiten mit Map aktivieren
document.getElementById('showMap').addEventListener('click', function () {
  window.map = initMap();
  window.newIcon = createCustomIcon();

  loadMarkers(map, newIcon);
  setupMapEventListeners(map, newIcon);
  resizeMap(map);

  window.startLocalGame = startLocalGame;

  window.editMarker = editMarker;
  document.addEventListener("DOMContentLoaded", function () {
    setupEditButton();
  });

  window.saveEditedMarker = saveEditedMarker;
  document.addEventListener("DOMContentLoaded", function () {
    setupSaveEditedMarkerButton();
  });

  window.deleteMarker = (id) => deleteMarker(id, map);

  window.addEventListener('resize', () => resizeMap(map));
});

// Beendete Partien anzeigen
document.getElementById('showTable').addEventListener('click', function () {
  loadPage(1); // Initiale Seite laden (Seite 1)
});

// Neues Spiel starten
document.getElementById('showGame').addEventListener('click', function () {
  startGame(); // Spiel starten
});
