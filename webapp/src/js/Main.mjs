var L = require('leaflet');

//Server beenden
window.shutdownServer = function() 
{
    fetch('/shutdown', { method: 'POST' })
        .then(response => 
        {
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
document.getElementById('showMap').addEventListener('click', 
    function() 
    { 
        console.log(window.location.pathname);
        document.getElementById('content').innerHTML = 
        '<div id="map"></div>'; 
        
        var map = L.map('map').setView([49.749, 6.637], 13); 
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);

        //Marker importieren
        var customIcon = L.Icon.extend({
            options:
            {
                shadowUrl: 'http://localhost:8080/assets/marker-shadow.png',
                iconSize:     [25, 41], 
                shadowSize:   [41, 41], 
                iconAnchor:   [12, 41],
                shadowAnchor: [12, 41],
                popupAnchor:  [1, -34]
            }
        })
        var newIcon = new customIcon({iconUrl: 'http://localhost:8080/assets/marker-icon.png'});

       //Marker erstellen
       function onMapClick(e) 
       { 
            var formHtml = 
            `    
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

        //Marker speichern
        window.saveMarker = function(lat, lng) 
        { 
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
            console.log(markerData);
            
            //in Datenbank schreiben
            fetch('/apiPlaceRoute/places/post', { //in server.mjs 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(markerData)
            })
            .then(response => response.text())
            .then(data => {
                alert(data);
            })
            .catch(error => {
                console.error('Fehler:', error);
            });
            

            var fixedLat = lat.toFixed(2);
            var fixedLng = lng.toFixed(2);
            var content = 
            `
            <b>Name:</b> <br>${name}<br>
            <b>Zugang:</b> <br>${access}<br>
            <b>Art:</b> <br>${type}<br>
            <b>Geokoordinaten:</b> <br>${fixedLat}, ${fixedLng}<br>
            <b>Anzahl Spielfelder:</b> <br>${fields}<br>
            <b>Notiz:</b> <br>${notes}<br>
            <button onclick="startGame(${lat}, ${lng})">Spiel starten</button>
            <button onclick="deleteMarker(${lat}, ${lng})">Marker löschen</button>
            `; 

            if (!name) 
            {
                alert("Bitte geben Sie einen Namen ein.");
                return;
            }
            if (fields < 1 || fields > 100) 
            {
                alert("Die Anzahl der Spielfelder muss zwischen 1 und 100 liegen.");
                return;
            }

            var marker = L.marker([lat, lng], {icon: newIcon}).addTo(map); 
            marker.bindPopup(content).openPopup(); 
            marker.on('popupopen', function() {
                document.querySelector('button[onclick^="deleteMarker"]').onclick = function() {
                    deleteMarker(marker);
                };
            });
            map.closePopup(); 
        }

        //Marker löschen
        window.deleteMarker = function(marker) 
        {
            map.removeLayer(marker);
        }

        //Map an Fenster anpassen
        function resizeMap() 
        {
            var mapDiv = document.getElementById('map');
            mapDiv.style.width = window.innerWidth + 'px';
            mapDiv.style.height = (window.innerHeight * 0.9) + 'px';
            map.invalidateSize();
        }

        window.addEventListener('resize', resizeMap);
        resizeMap();
    });

/*
document.getElementById('showTable').addEventListener('click', 
    function() { document.getElementById('content').innerHTML = 
        `
        <table> 
            <tr><th>Name</th><th>Punkte</th></tr> 
            <tr><td>John</td><td>25</td></tr> 
            <tr><td>Jane</td><td>30</td></tr> 
        </table>
        `; 
    });*/
    document.getElementById('showTable').addEventListener('click', 
        function() {
        fetch('/apiPlaceRoute/places/get')
            .then(response => response.json())
            .then(data => {
                let tableHtml = 
                    `<table>
                        <tr><th>Name</th>
                        <th>Zugang</th>
                        <th>Art</th>
                        <th>Anzahl Spielfelder</th>
                        <th>Geokoordinaten</th></tr>
                        <th>Notiz</th>`;
                data.forEach(marker => {
                    tableHtml += 
                    `<tr>
                        <td>${marker.name}</td>
                        <td>${marker.access}</td>
                        <td>${marker.type}</td>
                        <td>${marker.fields}</td>
                        <td>${marker.lat}, ${marker.lng}</td>
                        <td>${marker.notes}</td>
                    </tr>`;
                });
                tableHtml += '</table>';
                document.getElementById('content').innerHTML = tableHtml;
            })
            .catch(error => {
                console.error('Fehler beim Abrufen der Marker:', error);
            });
    });
    

document.getElementById('showGame').addEventListener('click', 
    function() { document.getElementById('content').innerHTML = 
        `
        <form action="game.php" method="post" id="game">
            <input type="text" name="player1">
            <input type="text" name="player2">
            <input type="submit" value="absenden">
        </form>
        `; 
    });

