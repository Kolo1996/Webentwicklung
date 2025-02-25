var L = require('leaflet');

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
document.getElementById('showMap').addEventListener('click', function() {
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
                    <b>Name:</b> <br>${markerData.name}<br>
                    <b>Zugang:</b> <br>${markerData.access}<br>
                    <b>Art:</b> <br>${markerData.type}<br>
                    <b>Geokoordinaten:</b> <br>${markerData.lat.toFixed(2)}, ${markerData.lng.toFixed(2)}<br>
                    <b>Anzahl Spielfelder:</b> <br>${markerData.fields}<br>
                    <b>Notiz:</b> <br>${markerData.notes}<br>
                    <button onclick="startLocalGame(${markerData.id})">Spiel starten</button>
                    <button onclick="deleteMarker(${markerData.id})">Marker löschen</button>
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
                        <option value="Oeffentlich">Öffentlich</option> 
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
            alert(data.message);
    
            var content = `
                <b>Name:</b> <br>${name}<br>
                <b>Zugang:</b> <br>${access}<br>
                <b>Art:</b> <br>${type}<br>
                <b>Geokoordinaten:</b> <br>${lat.toFixed(2)}, ${lng.toFixed(2)}<br>
                <b>Anzahl Spielfelder:</b> <br>${fields}<br>
                <b>Notiz:</b> <br>${notes}<br>
                <button id="startGameBtn" onClick="startLocalGame(${markerId})">Spiel starten</button>
                <button id="deleteMarkerBtn" onclick="deleteMarker(${markerId})">Marker löschen</button>
            `;
    
            if (!name) {
                alert("Bitte geben Sie einen Namen ein.");
                return;
            }
            if (fields < 1 || fields > 100) {
                alert("Die Anzahl der Spielfelder muss zwischen 1 und 100 liegen.");
                return;
            }
    
            var marker = L.marker([lat, lng], { icon: newIcon }).addTo(map);
            marker.bindPopup(content).openPopup();
    
            // Markieren der ID
            marker._leaflet_id = markerId;  // Internes Leaflet-ID
            marker.markerId = markerId; // Eigene Marker-ID aus der Datenbank
    
            // Event-Listener für Start Game Button hinzufügen
            document.getElementById('startGameBtn').addEventListener('click', function() {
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
            alert(data.message);  // Nachricht vom Server anzeigen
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
});


// Anzeige der Marker in Tabelle
document.getElementById('showTable').addEventListener('click', function () {
    loadPage(1);  // Initiale Seite laden (Seite 1)
});

function loadPage(page) {
    fetch(`/apiFinishedMatchRoute/finishedMatches/get?page=${page}&limit=20`)
        .then(response => response.json())
        .then(data => {
            if (data && Array.isArray(data.matches)) {
                let tableHtml = `
                    <table>
                        <tr><th>Match ID</th>
                        <th>Team 1</th>
                        <th>Team 2</th>
                        <th>Point 1</th>
                        <th>Point 2</th>
                        <th>Timestamp</th>
                        <th>Location</th></tr>
                `;

                data.matches.forEach(match => {
                    let locationName = '';
                    if (match.location_id !== null) {
                        fetch(`/apiPlaceRoute/places/get/${match.location_id}`)
                            .then(response => response.json())
                            .then(placeData => {
                                locationName = placeData.name;
                            })
                            .catch(err => console.error('Error fetching location:', err));
                    }

                    tableHtml += `
                        <tr>
                            <td>${match.id}</td>
                            <td>${match.team1}</td>
                            <td>${match.team2}</td>
                            <td>${match.point1}</td>
                            <td>${match.point2}</td>
                            <td>${match.end_time}</td>
                            <td>${locationName || 'N/A'}</td>
                        </tr>
                    `;
                });
                tableHtml += '</table>';

                // Pagination controls
                const paginationControls = `
                    <button onclick="loadPage(1)">First</button>
                    <button onclick="loadPage(${data.pagination.currentPage - 1})">Previous</button>
                    <button onclick="loadPage(${data.pagination.currentPage + 1})">Next</button>
                    <button onclick="loadPage(${data.pagination.totalPages})">Last</button>
                `;

                document.getElementById('content').innerHTML = tableHtml + paginationControls;
            } else {
                console.error("Invalid response format or empty matches data");
                document.getElementById('content').innerHTML = "Keine Partien gefunden.";
            }
        })
        .catch(error => {
            console.error('Error fetching matches:', error);
            document.getElementById('content').innerHTML = "Fehler beim Laden der Partien.";
        });
}




/*
document.getElementById('showGame').addEventListener('click', function () {
    // Erstelle das Spielformular
    document.getElementById('content').innerHTML =
        ` 
        <form id="gameForm">
            <label>Team 1:
                <input type="text" id="team1" name="team1" required>
            </label><br>
            <label>Team 2:
                <input type="text" id="team2" name="team2" required>
            </label><br>
            <input type="submit" value="Spiel starten">
        </form>
        `;

    const gameForm = document.getElementById('gameForm');
    gameForm.addEventListener('submit', function (event) {
        event.preventDefault();
        
        const team1 = document.getElementById('team1').value;
        const team2 = document.getElementById('team2').value;
        const location_id = window.location_id;
        
        if (!team1 || !team2) {
            alert("Beide Teams müssen angegeben werden.");
            return;
        }
        
        // Erstelle das Match auf dem Server
        fetch('/apiRunningMatchRoute/runningMatches/post', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                team1: team1,
                team2: team2,
                location_id: location_id
            })
        })
        .then(response => response.json())
        .then(data => {
            console.log(data);
            const matchId = data.id;
            alert("Spiel gestartet!");

            // Entferne das Formular zum Spiel erstellen
            document.getElementById('gameForm').style.display = 'none';

            // Formular für die Punkteingabe anzeigen
            const scoreFormHTML = `
                <form id="scoreForm">
                    <label>Punkte Team 1:
                        <input type="number" id="point1" required>
                    </label><br>
                    <label>Punkte Team 2:
                        <input type="number" id="point2" required>
                    </label><br>
                    <input type="submit" value="Punkte speichern">
                </form>
                <div id="scoreBoard"></div>
                <button id="endGameBtn">Ende</button>
            `;

            // Füge das Punktestandformular in den DOM ein
            document.getElementById('content').innerHTML = scoreFormHTML;

            // Event listener für das Punktespeicherformular
            const scoreForm = document.getElementById('scoreForm');
            scoreForm.addEventListener('submit', function (event) {
                event.preventDefault();
                
                const point1 = document.getElementById('point1').value;
                const point2 = document.getElementById('point2').value;
                
                // Punkte speichern
                saveScore(matchId, point1, point2);
            });

            // Anzeigen der Punktetafel für das Spiel
            showScores(matchId);
////////////////////////////////////////////HIER WEITER/////////////////////////////////////////////////////
            const endGameBtn = document.getElementById('endGameBtn');
            endGameBtn.addEventListener('click', function () {
                const matchId = data.id;
                const team1 = document.getElementById('team1').value;
                const team2 = document.getElementById('team2').value;
                const point1 = document.getElementById('point1').value;
                const point2 = document.getElementById('point2').value;
                endGame(matchId, team1, team2, point1, point2);  // Endgame-Funktion aufrufen
            });
        })
        .catch(error => {
            console.error('Fehler beim Erstellen des Spiels:', error);
        });
    });
});

// Punktestände für ein Match anzeigen
function showScores(matchId) {
    fetch(`/apiScoreRoute/scores/get/${matchId}`)
        .then(response => response.json())
        .then(data => {
            const scoreBoard = document.getElementById('scoreBoard');
            let scoreTable = `<h3>Scoreboard:</h3><table><tr><th>Team 1</th><th>Team 2</th><th>Score</th></tr>`;
            let total1 = 0;
            let total2 = 0;
            data.forEach(score => {
                total1 += score.point1;
                total2 += score.point2;

                scoreTable += `
                    <tr>
                        <td>${score.point1}</td>
                        <td>${score.point2}</td>
                        <td>${total1}/${total2}</td>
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
        alert("Punkte gespeichert!");
        showScores(matchId);  // Die Punktetafel erneut anzeigen
    })
    .catch(error => {
        console.error('Fehler beim Speichern der Punkte:', error);
    });
}

function endGame(matchId, team1, team2, point1, point2) {
    const location_id = window.location_id;
    // Zuerst das abgeschlossene Spiel speichern
    fetch('/apiFinishedMatchRoute/finishedMatches/post', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            matchId: matchId, 
            team1: team1,
            team2: team2,
            point1: point1, 
            point2: point2,
            location_id: location_id
        })
    })
    .then(response => response.json())
    .then(data => {
        alert('Spiel beendet und gespeichert');
        
        window.location_id = null;

        // Danach das laufende Spiel löschen
        fetch(`/apiRunningMatchRoute/runningMatches/delete/${matchId}`, {
            method: 'DELETE',
        })
        .then(response => response.json())
        .then(() => {
            alert('Laufendes Spiel gelöscht');

            // Den Klick auf #showGame auslösen, um das Spielformular zurückzusetzen
            document.getElementById('showGame').click();
        })
        .catch(error => {
            console.error('Fehler beim Löschen des laufenden Spiels:', error);
        });
    })
    .catch(error => {
        console.error('Fehler beim Speichern des beendeten Spiels:', error);
    });
}
*/

// Hilfsfunktion, um den aktuellen Zeitstempel zu erhalten
function getCurrentTimestamp() {
    const now = new Date();
    const pad = num => num.toString().padStart(2, '0');
    const year = now.getFullYear();
    const month = pad(now.getMonth() + 1); // Monate beginnen bei 0
    const day = pad(now.getDate());
    const hours = pad(now.getHours());
    const minutes = pad(now.getMinutes());
    const seconds = pad(now.getSeconds());
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// Globale Variablen initialisieren
window.currentMatchId = null;
window.currentTeam1 = null;
window.currentTeam2 = null;
window.currentScore = { point1: 0, point2: 0 };

document.getElementById('showGame').addEventListener('click', function () {
    window.currentScore = {point1: 0, point2: 0};
    // Erstelle das Spielformular
    document.getElementById('content').innerHTML =
        ` 
        <form id="gameForm">
            <label>Team 1:
                <input type="text" id="team1" name="team1" required>
            </label><br>
            <label>Team 2:
                <input type="text" id="team2" name="team2" required>
            </label><br>
            <input type="submit" value="Spiel starten">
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
            alert("Spiel gestartet!");
    
            // Entferne das Formular zum Spiel erstellen
            document.getElementById('gameForm').style.display = 'none';
    
            // Formular für die Punkteingabe anzeigen
            const scoreFormHTML = `
                <form id="scoreForm">
                    <label>Punkte Team 1:
                        <input type="number" id="point1" required>
                    </label><br>
                    <label>Punkte Team 2:
                        <input type="number" id="point2" required>
                    </label><br>
                    <input type="submit" value="Punkte speichern">
                </form>
                <div id="scoreBoard"></div>
                <button id="endGameBtn">Ende</button>
            `;
    
            // Füge das Punktestandformular in den DOM ein
            document.getElementById('content').innerHTML = scoreFormHTML;
    
            // Event listener für das Punktespeicherformular
            const scoreForm = document.getElementById('scoreForm');
            scoreForm.addEventListener('submit', function (event) {
                event.preventDefault();
                
                const point1 = document.getElementById('point1').value;
                const point2 = document.getElementById('point2').value;
                
                // Punkte speichern und in der globalen Variable aktualisieren
                saveScore(window.currentMatchId, point1, point2);
            });
    
            // Punktestand anzeigen
            showScores(window.currentMatchId);
    
            // EndGame-Button konfigurieren
            const endGameBtn = document.getElementById('endGameBtn');
            endGameBtn.addEventListener('click', function () {
                // Hole Teams und Punkte aus den globalen Variablen
                
                endGame(window.currentMatchId, window.currentTeam1, window.currentTeam2, 
                    window.currentScore.point1, window.currentScore.point2);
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
        alert("Punkte gespeichert!");
        // Aktualisiere die globalen Punkte
        window.currentScore = {
            point1: Number(point1),
            point2: Number(point2)
        };
        window.currentScore.point1 += Number(point1);
        window.currentScore.point2 += Number(point2);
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
            let scoreTable = `<h3>Scoreboard:</h3><table><tr><th>Team 1</th><th>Team 2</th><th>Score</th></tr>`;
            let total1 = 0;
            let total2 = 0;
            data.forEach(score => {
                total1 += score.point1;
                total2 += score.point2;
    
                scoreTable += `
                    <tr>
                        <td>${score.point1}</td>
                        <td>${score.point2}</td>
                        <td>${total1}/${total2}</td>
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
            point1: point1, 
            point2: point2,
            location_id: location_id
        })
    })
    .then(response => response.json())
    .then(data => {
        alert('Spiel beendet und gespeichert');
        
        window.location_id = null;
    
        // Danach das laufende Spiel löschen
        fetch(`/apiRunningMatchRoute/runningMatches/delete/${id}`, {
            method: 'DELETE',
        })
        .then(response => response.json())
        .then(() => {
            alert('Laufendes Spiel gelöscht');
    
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
}
