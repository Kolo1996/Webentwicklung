// Globale Variablen (werden in der main.mjs definiert und hier genutzt)
export function initScoreLogic() {
    document.getElementById('showGame').addEventListener('click', function () {
        window.currentScore = { point1: 0, point2: 0 };
        window.totalScore = { point1: 0, point2: 0 };
        // Erstelle das Spielformular
        document.getElementById('content').innerHTML = `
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
            console.log("Match gestartet mit", window.currentTeam1, window.currentTeam2, location_id);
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
                window.currentMatchId = data.id;
                document.getElementById('gameForm').style.display = 'none';
                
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
                document.getElementById('content').innerHTML = scoreFormHTML;
                
                const scoreForm = document.getElementById('scoreForm');
                scoreForm.addEventListener('submit', function (event) {
                    event.preventDefault();
                    
                    window.currentScore.point1 = document.getElementById('point1').value;
                    window.currentScore.point2 = document.getElementById('point2').value;
                    
                    window.totalScore.point1 += Number(window.currentScore.point1);
                    window.totalScore.point2 += Number(window.currentScore.point2);
                    
                    saveScore(window.currentMatchId, window.currentScore.point1, window.currentScore.point2);
                    scoreForm.reset();
                });
                
                showScores(window.currentMatchId);
                
                const endGameButton = document.getElementById('endGameButton');
                endGameButton.addEventListener('click', function () {
                    endGame(window.currentMatchId, window.currentTeam1, window.currentTeam2, 
                        window.totalScore.point1, window.totalScore.point2);
                });
            })
            .catch(error => {
                console.error('Fehler beim Erstellen des Spiels:', error);
            });
        });
    });
}

// Speichere eine Runde
export function saveScore(matchId, point1, point2) {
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
        window.currentScore = {
            point1: Number(point1),
            point2: Number(point2)
        };
        showScores(matchId);
    })
    .catch(error => {
        console.error('Fehler beim Speichern der Punkte:', error);
    });
}

// Zeige Punktestand der momentanen Partie an
export function showScores(matchId) {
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


// Beende die Partie
export function endGame(id, team1, team2, point1, point2) {
    const location_id = window.location_id;
    console.log(id, team1, team2, point1, point2, location_id);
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
        
        fetch(`/apiRunningMatchRoute/runningMatches/delete/${id}`, {
            method: 'DELETE',
        })
        .then(response => response.json())
        .then(() => {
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