
export function deleteFinishedMatch(matchId) {
    fetch(`/apiFinishedMatchRoute/finishedMatches/delete/${matchId}`, {
        method: 'DELETE',
    })
    .then(response => response.json())
    .then(() => {
        // Nach der Löschung die aktuelle Seite neu laden
        loadPage(1);
    })
    .catch(error => {
        console.error('Fehler beim Löschen des Matches:', error);
        alert('Fehler beim Löschen des Matches');
    });
}


export async function showMatchDetails(matchId) {
    try {
        // Lade Punktedaten für das ausgewählte Match
        const response = await fetch(`/apiScoreRoute/scores/get/${matchId}`);
        const matchData = await response.json();

        let detailsHtml = `<h5>Punkte nach Runden</h5>`;

        // Punktedaten überprüfen und anzeigen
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

        // Event-Listener für den Lösch-Button in der Detailansicht
        document.getElementById('deleteFinishedMatchButton').addEventListener('click', function () {
            if (confirm('Möchtest du dieses Match wirklich löschen?')) {
                deleteFinishedMatch(matchId);
            }
        });
    } catch (error) {
        console.error("Fehler beim Laden der Match-Details:", error);
        document.getElementById('matchDetails').innerHTML = "<p>Fehler beim Laden der Match-Details.</p>";
    }
}

export async function loadPage(page) {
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

/*function deleteFinishedMatch(matchId) {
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


export async function showMatchDetails(matchId) {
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
}*/
