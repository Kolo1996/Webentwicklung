
import { 
        initMap, 
        createCustomIcon, 
        loadMarkers, 
        setupMapEventListeners, 
        resizeMap, 
        deleteMarker, 
        startLocalGame} 
from './mapHandler.mjs';

//import L from 'leaflet';

import {
    initScoreLogic
}
from './scoreHandler.mjs';

import {
        deleteFinishedMatch,
        showMatchDetails,
        loadPage
}
from './matchHandler.mjs';


//Server beenden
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
}

//HTML-MAP
/*document.getElementById('showMap').addEventListener('click', function() {
    console.log(window.location.pathname);
    document.getElementById('content').innerHTML = '<div id="map"></div>';

    var map = L.map('map').setView([49.749, 6.637], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Marker importieren
    var customIcon = L.Icon.extend({
        options: {
            shadowUrl: 'http://localhost:8080/assets/marker-shadow.png',
            iconSize: [25, 41],
            shadowSize: [41, 41],
            iconAnchor: [12, 41],
            shadowAnchor: [12, 41],
            popupAnchor: [1, -34]
        }
    });
    var newIcon = new customIcon({ iconUrl: 'http://localhost:8080/assets/marker-icon.png' });

    // Fetch markers from the database and display them on the map
    fetch('/apiPlaceRoute/places/get')
        .then(response => response.json())
        .then(data => {
            data.forEach(markerData => {
                var content = `
                <div class="markerContent">
                    <label><b>Name:</b></label> <span>${markerData.name}</span><br>
                    <label><b>Zugang:</b></label> <span>${markerData.access}</span><br>
                    <label><b>Art:</b></label> <span>${markerData.type}</span><br>
                    <label><b>Geokoordinaten:</b></label> <span>${markerData.lat.toFixed(2)}, ${markerData.lng.toFixed(2)}</span><br>
                    <label><b>Anzahl Spielfelder:</b></label> <span>${markerData.fields}</span><br>
                    <label><b>Notiz:</b></label> <span>${markerData.notes}</span><br>
                    <label></label>
                    <button id="startGameButton" onClick="startLocalGame(${markerData.id})">Partie starten</button>
                    <button id="deleteMarkerButton" onclick="deleteMarker(${markerData.id})">Löschen</button>
                </div>
            `;

                var marker = L.marker([markerData.lat, markerData.lng], { icon: newIcon }).addTo(map);
                marker.bindPopup(content);
            });
        })
        .catch(error => {
            console.error('Fehler beim Abrufen der Marker:', error);
        });

    // Marker erstellen
    function onMapClick(e) {
        var formHtml = `
            <div class="popup-form">
                <label>Name: 
                    <input type="text" id="name" required/>
                </label><br>
                <label>Zugang:
                    <select type="text" id="access"> 
                        <option value="Öffentlich">Öffentlich</option> 
                        <option value="Privat">Privat</option>
                    </select> 
                </label><br>
                <label>Art:
                    <select type="text" id="type"> 
                        <option value="Outdoor">Outdoor</option> 
                        <option value="Indoor">Indoor</option>
                    </select> 
                </label><br>
                <label>Anzahl Spielfelder:
                    <input type="number" id="fields" min="1" max="1000" required/>
                </label><br>
                <label>Notiz (optional):
                    <input type="text" id="notes" maxlength="255"/><label><br>
                </label><br>
                <button onclick="saveMarker(${e.latlng.lat}, ${e.latlng.lng})">Marker speichern</button> 
            </div> 
        `;
        L.popup().setLatLng(e.latlng).setContent(formHtml).openOn(map);
    }

    map.on('click', onMapClick);

    // Marker speichern
    window.saveMarker = function(lat, lng) {
        var name = document.getElementById('name').value;
        var access = document.getElementById('access').value;
        var type = document.getElementById('type').value;
        var fields = document.getElementById('fields').value;
        var notes = document.getElementById('notes').value;
    
        var markerData = {
            name: name,
            access: access,
            type: type,
            fields: fields,
            lat: lat,
            lng: lng,
            notes: notes
        };
    
        // In Datenbank schreiben
        fetch('/apiPlaceRoute/places/post', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(markerData)
        })
        .then(response => response.json())
        .then(data => {
            var markerId = data.id;  // ID vom Server erhalten und in den Marker einfügen
    
            var content = `
                <div class="markerContent">
                    <label><b>Name:</b></label> <span>${name}</span><br>
                    <label><b>Zugang:</b></label> <span>${access}</span><br>
                    <label><b>Art:</b></label> <span>${type}</span><br>
                    <label><b>Geokoordinaten:</b></label> <span>${lat.toFixed(2)}, ${lng.toFixed(2)}</span><br>
                    <label><b>Anzahl Spielfelder:</b></label> <span>${fields}</span><br>
                    <label><b>Notiz:</b></label> <span>${notes}</span><br>
                    <label></label>
                    <button id="startGameButton" onClick="startLocalGame(${markerId})">Partie starten</button>
                    <button id="deleteMarkerButton" onclick="deleteMarker(${markerId})">Löschen</button>
                </div>
            `;
    
            if (!name) {
                alert("Bitte geben Sie einen Namen ein.");
                return;
            }
            if (fields < 1 || fields > 1000) {
                alert("Die Anzahl der Spielfelder muss zwischen 1 und 1000 liegen.");
                return;
            }
    
            var marker = L.marker([lat, lng], { icon: newIcon }).addTo(map);
            marker.bindPopup(content).openPopup();
    
            // Markieren der ID
            marker._leaflet_id = markerId;  // Internes Leaflet-ID
            marker.markerId = markerId; // Eigene Marker-ID aus der Datenbank
    
            // Event-Listener für Start Game Button hinzufügen
            document.getElementById('startGameButton').addEventListener('click', function() {
                console.log("BUTTON");
                startLocalGame(marker.markerId);  // startLocalGame mit markerId aufrufen
            });
    
            map.closePopup();
        })
        .catch(error => {
            console.error('Fehler:', error);
        });
    }
    
    window.startLocalGame = function(id) {
        window.location_id = id;
        console.log("START WITH ID", window.location_id);
        document.getElementById('showGame').click();
    }

    // Marker löschen
    window.deleteMarker = function(id) {
        // Sende den Request zum Löschen des Markers basierend auf der ID
        fetch(`/apiPlaceRoute/places/delete/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        })
        .then(response => response.json())
        .then(data => {
            console.log('Marker gelöscht', data);

            // Entferne den Marker von der Karte
            map.eachLayer(function(layer) {
                if (layer instanceof L.Marker && layer._leaflet_id === id) {
                    map.removeLayer(layer);  // Marker direkt aus der Karte entfernen
                }
            });

            // Optional: Karte neu rendern
            document.getElementById('showMap').click();  // Karte neu initialisieren, falls notwendig
        })
        .catch(error => {
            console.error('Fehler beim Löschen des Markers:', error);
        });
    }

    // Map an Fenster anpassen
    function resizeMap() {
        var mapDiv = document.getElementById('map');
        mapDiv.style.width = window.innerWidth + 'px';
        mapDiv.style.height = (window.innerHeight * 0.9) + 'px';
        map.invalidateSize();
    }

    window.addEventListener('resize', resizeMap);
    resizeMap();
}); */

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


document.getElementById('showTable').addEventListener('click', function () {
    loadPage(1);  // Initiale Seite laden (Seite 1)
});

window.deleteFinishedMatch = deleteFinishedMatch;
window.showMatchDetails = showMatchDetails;

/*async function loadPage(page) {
    if (page <= 0) page = 1;
    const response = await fetch(`/apiFinishedMatchRoute/finishedMatches/get?page=${page}&limit=5`);
    const data = await response.json();
    
    if (data.message) {
        document.getElementById('content').innerHTML = `<div class="emptyTable">Keine Partien gefunden.</div>`;
        return;
    }

    if (data && Array.isArray(data.matches)) {
        console.log("Page aufbauen mit:", data);

        // Location-Anfragen erstellen und Reihenfolge beibehalten
        const locationPromises = data.matches.map(async (match) => {
            if (match.location_id !== null) {
                try {
                    const placeResponse = await fetch(`/apiPlaceRoute/places/getID/${match.location_id}`);
                    const placeData = await placeResponse.json();
                    return placeData[0]?.name || 'N/A';
                } catch (err) {
                    console.error('Error fetching location:', err);
                    return 'N/A';
                }
            }
            return 'N/A';
        });

        // Warten, bis alle Requests abgeschlossen sind
        const locations = await Promise.all(locationPromises);

        // Tabelle mit den geladenen Locations rendern
        let tableHtml = `
            <table class="finishedTable">
                <tr>
                    <th>Team 1</th>
                    <th>Team 2</th>
                    <th>Punkte Team 1</th>
                    <th>Punkte Team 2</th>
                    <th>Timestamp</th>
                    <th>Location</th>
                    <th>Details</th>
                </tr>
        `;

        data.matches.forEach((match, index) => {
            tableHtml += `
                <tr>
                    <td>${match.team1}</td>
                    <td>${match.team2}</td>
                    <td>${match.point1}</td>
                    <td>${match.point2}</td>
                    <td>${match.timestamp}</td>
                    <td>${locations[index]}</td>
                    <td><button class="showDetails" data-match-id="${match.id}">Details</button></td>
                </tr>
            `;
        });

        tableHtml += '</table>';

        // Pagination Controls
        const paginationControls = `
            <button class="pagination" data-page="1" ${data.pagination.currentPage === 1 ? 'disabled' : ''}>Erste Seite</button>
            <button class="pagination" data-page="${data.pagination.currentPage - 1}" ${data.pagination.currentPage === 1 ? 'disabled' : ''}>Vorherige Seite</button>
            <button class="pagination" data-page="${data.pagination.currentPage + 1}" ${data.pagination.currentPage === data.pagination.totalPages ? 'disabled' : ''}>Nächste Seite</button>
            <button class="pagination" data-page="${data.pagination.totalPages}" ${data.pagination.currentPage === data.pagination.totalPages ? 'disabled' : ''}>Letzte Seite</button>
        `;

        // Hier den inneren Inhalt der Seite löschen, bevor neuen Content geladen wird
        document.getElementById('content').innerHTML = tableHtml + paginationControls + `<div id="matchDetails"></div>`;

        // Event Delegation: Fange alle Klicks auf Pagination und Details-Buttons ab
        document.getElementById('content').addEventListener('click', function(event) {
            if (event.target && event.target.classList.contains('showDetails')) {
                const matchId = event.target.getAttribute('data-match-id');
                showMatchDetails(matchId);  // Aufruf der Funktion
            }
            if (event.target && event.target.classList.contains('pagination')) {
                const page = parseInt(event.target.getAttribute('data-page'));  // Seitenzahl als Zahl extrahieren
                if (page && page !== data.pagination.currentPage) {
                    loadPage(page);  // Neue Seite laden
                }
            }
        });
    } else {
        console.error("Invalid response format or empty matches data");
        document.getElementById('content').innerHTML = "Keine Partien gefunden.";
    }
}

function deleteFinishedMatch(matchId) {
    fetch(`/apiFinishedMatchRoute/finishedMatches/delete/${matchId}`, {
        method: 'DELETE',
    })
    .then(response => response.json())
    .then(data => {
        
        // Nach der Löschung die aktuelle Seite neu laden.
        // Falls du eine globale Variable für die aktuelle Seite hast, kannst du diese verwenden.
        // Hier laden wir einfach Seite 1 neu:
        loadPage(1);
        // Oder alternativ:
        //window.location.reload(); 
    })
    .catch(error => {
        console.error('Fehler beim Löschen des Matches:', error);
        alert('Fehler beim Löschen des Matches');
    });
}


async function showMatchDetails(matchId) {
    // Lade Punktedaten für das ausgewählte Match
    const response = await fetch(`/apiScoreRoute/scores/get/${matchId}`);
    const matchData = await response.json();

    let detailsHtml = `<h5>Punkte nach Runden</h5>`;

    // Hier werden die Punktedaten überprüft und angezeigt
    if (matchData && Array.isArray(matchData) && matchData.length > 0) {
        detailsHtml += `
            <table class="finishedTable">
                <tr>
                    <th>Team 1</th>
                    <th>Team 2</th>
                    <th>Timestamp</th>
                </tr>
        `;

        matchData.forEach(score => {
            detailsHtml += `
                <tr>
                    <td>${score.point1}</td>
                    <td>${score.point2}</td>
                    <td>${score.timestamp}</td>
                </tr>
            `;
        });

        detailsHtml += '</table>';
    } else {
        detailsHtml += '<p>Keine Daten verfügbar.</p>';
    }

    // Button "Match löschen" hinzufügen
    detailsHtml += `<br><button id="deleteFinishedMatchButton">Match löschen</button>`;

    document.getElementById('matchDetails').innerHTML = detailsHtml;

    // Event-Listener für den Lösch-Button in der Detailanzeige
    document.getElementById('deleteFinishedMatchButton').addEventListener('click', function() {
        // Bestätigung abfragen
        if (confirm('Möchtest du dieses Match wirklich löschen?')) {
            deleteFinishedMatch(matchId);
        }
    });
}

*/


// Globale Variablen initialisieren
window.currentMatchId = null;
window.currentTeam1 = null;
window.currentTeam2 = null;
window.currentScore = { point1: 0, point2: 0 };
window.totalScore = { point1: 0, point2: 0};

/*
document.getElementById('showGame').addEventListener('click', function () {
    window.currentScore = {point1: 0, point2: 0};
    window.totalScore = {point1: 0, point2: 0};
    // Erstelle das Spielformular
    document.getElementById('content').innerHTML =
        ` 
        <form id="gameForm">
            <div class="formField">
                <label for="team1">Team 1</label>
                <input type="text" id="team1" name="team1" required>
            </div> 
            <div class="formField">
                <label for="team2">Team 2</label>
                <input type="text" id="team2" name="team2" required>
            </div>
            <div class="formField">
                <input type="submit" value="Spiel starten">
            </div>
        </form>
        `;
    
    const gameForm = document.getElementById('gameForm');
    gameForm.addEventListener('submit', function (event) {
        event.preventDefault();
        
        // Hole Teamwerte aus dem Formular und speichere sie global
        window.currentTeam1 = document.getElementById('team1').value;
        window.currentTeam2 = document.getElementById('team2').value;
        const location_id = window.location_id;
        
        if (!window.currentTeam1 || !window.currentTeam2) {
            alert("Beide Teams müssen angegeben werden.");
            return;
        }
        console.log("Match gestartet mit",window.currentTeam1, window.currentTeam2, location_id);
        // Erstelle das Match auf dem Server
        fetch('/apiRunningMatchRoute/runningMatches/post', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                team1: window.currentTeam1,
                team2: window.currentTeam2,
                location_id: location_id
            })
        })
        .then(response => response.json())
        .then(data => {
            // Speichere die Match-ID global
            window.currentMatchId = data.id;
    
            // Entferne das Formular zum Spiel erstellen
            document.getElementById('gameForm').style.display = 'none';
    
            // Formular für die Punkteingabe anzeigen
            const scoreFormHTML = `
                    <form id="scoreForm">
                        <div class="formField">
                            <label for="point1">Punkte Team ${window.currentTeam1}</label>
                            <input type="number" id="point1" required>
                        </div>
                        <div class="formField">
                            <label for="point2">Punkte Team ${window.currentTeam2}</label>
                            <input type="number" id="point2" required>
                        </div>
                        <div class="formField">
                            <input type="submit" value="Punkte speichern">
                        </div>
                    </form>
                    <div id="scoreBoard"></div>
                    <button id="endGameButton">Partie beenden</button>
            `;
            // Füge das Punktestandformular in den DOM ein
            document.getElementById('content').innerHTML = scoreFormHTML;
    
            // Event listener für das Punktespeicherformular
            const scoreForm = document.getElementById('scoreForm');
            scoreForm.addEventListener('submit', function (event) {
                event.preventDefault();
                
                window.currentScore.point1 = document.getElementById('point1').value;
                window.currentScore.point2 = document.getElementById('point2').value;
                
                window.totalScore.point1 += Number(window.currentScore.point1);
                window.totalScore.point2 += Number(window.currentScore.point2);
                
                // Punkte speichern und in der globalen Variable aktualisieren
                saveScore(window.currentMatchId, window.currentScore.point1, window.currentScore.point2);
                scoreForm.reset();
            });
    
            // Punktestand anzeigen
            showScores(window.currentMatchId);
    
            // EndGame-Button konfigurieren
            const endGameButton = document.getElementById('endGameButton');
            endGameButton.addEventListener('click', function () {
                // Hole Teams und Punkte aus den globalen Variablen
                
                endGame(window.currentMatchId, window.currentTeam1, window.currentTeam2, 
                    window.totalScore.point1, window.totalScore.point2);
            });
        })
        .catch(error => {
            console.error('Fehler beim Erstellen des Spiels:', error);
        });
    });
});


// Punktestand speichern
function saveScore(matchId, point1, point2) {
    fetch('/apiScoreRoute/scores/post', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            match_id: matchId,
            point1: point1,
            point2: point2
        })
    })
    .then(response => response.json())
    .then(data => {
        // Aktualisiere die globalen Punkte
        window.currentScore = {
            point1: Number(point1),
            point2: Number(point2)
        };
        showScores(matchId);  // Die Punktetafel erneut anzeigen
    })
    .catch(error => {
        console.error('Fehler beim Speichern der Punkte:', error);
    });
}

// Punktestände anzeigen
function showScores(matchId) {
    fetch(`/apiScoreRoute/scores/get/${matchId}`)
        .then(response => response.json())
        .then(data => {
            const scoreBoard = document.getElementById('scoreBoard');
            let scoreTable = `
                    <table class="finishedTable">
                        <tr>
                            <th>Punkte ${window.currentTeam1}</th>
                            <th>Punkte ${window.currentTeam2}</th>
                            <th>Zwischenstand</th>
                        </tr>`;
            let total1 = 0;
            let total2 = 0;
            data.forEach(score => {
                total1 += score.point1;
                total2 += score.point2;
    
                scoreTable += `
                    <tr>
                        <td>${score.point1}</td>
                        <td>${score.point2}</td>
                        <td>${total1} : ${total2}</td>
                    </tr>
                `;
            });
    
            scoreTable += '</table>';
            scoreBoard.innerHTML = scoreTable;
        })
        .catch(error => {
            console.error('Fehler beim Abrufen der Punktestände:', error);
        });
}
    
// Spiel beenden
function endGame(id, team1, team2, point1, point2) {
    const location_id = window.location_id;
    console.log(id, team1, team2, point1, point2, location_id);
    // Zuerst das abgeschlossene Spiel speichern
    fetch('/apiFinishedMatchRoute/finishedMatches/post', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id: id, 
            team1: team1,
            team2: team2,
            point1: Number(point1), 
            point2: Number(point2),
            location_id: location_id
        })
    })
    .then(response => response.json())
    .then(data => {
        
        window.location_id = null;
    
        // Danach das laufende Spiel löschen
        fetch(`/apiRunningMatchRoute/runningMatches/delete/${id}`, {
            method: 'DELETE',
        })
        .then(response => response.json())
        .then(() => {    
            // Zurücksetzen: Klick auf #showGame auslösen, um das Spielformular zurückzusetzen
            document.getElementById('showGame').click();
        })
        .catch(error => {
            console.error('Fehler beim Löschen des laufenden Spiels:', error);
        });
    })
    .catch(error => {
        console.error('Fehler beim Speichern des beendeten Spiels:', error);
    });
} */

    initScoreLogic();
