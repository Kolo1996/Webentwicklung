import L from 'leaflet';


// Karte erstellen und auf Trier zentrieren
export function initMap() {
    console.log(window.location.pathname);
    document.getElementById('content').innerHTML = '<div id="map"></div>';
    const map = L.map('map').setView([49.749, 6.637], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    return map;
}

// Möglichkeit, eigene Icons zu benutzen
export function createCustomIcon() {
    return new (L.Icon.extend({
        options: {
            shadowUrl: 'http://localhost:8080/assets/marker-shadow.png',
            iconSize: [25, 41],
            shadowSize: [41, 41],
            iconAnchor: [12, 41],
            shadowAnchor: [12, 41],
            popupAnchor: [1, -34]
        }
    }))({ iconUrl: 'http://localhost:8080/assets/marker-icon.png' });
}

// Marker aus Datenbank auslesen und in Popup schreiben
export function loadMarkers(map, newIcon) {
    fetch('/apiPlaceRoute/places/get')
        .then(response => response.json())
        .then(data => {
            data.forEach(markerData => {
                const content = `
                <div class="markerContent">
                    <label><b>Name:</b></label> <span>${markerData.name}</span><br>
                    <label><b>Zugang:</b></label> <span>${markerData.access}</span><br>
                    <label><b>Art:</b></label> <span>${markerData.type}</span><br>
                    <label><b>Geokoordinaten:</b></label> <span>${markerData.lat.toFixed(2)}, ${markerData.lng.toFixed(2)}</span><br>
                    <label><b>Anzahl Spielfelder:</b></label> <span>${markerData.fields}</span><br>
                    <label><b>Notiz:</b></label> <span>${markerData.notes}</span><br>
                    <button id="startGameButton" onclick="startLocalGame(${markerData.id})">Partie starten</button>
                    <button id="deleteMarkerButton" onclick="deleteMarker(${markerData.id})">Löschen</button>
                </div>
            `;
                const marker = L.marker([markerData.lat, markerData.lng], { icon: newIcon }).addTo(map);
                marker.bindPopup(content);
            });
        })
        .catch(error => console.error('Fehler beim Abrufen der Marker:', error));
}

// Marker durch Click auf Map erstellen
export function onMapClick(e, map, newIcon) {
    const formHtml = `
        <div class="popup-form">
            <label>Name: <input type="text" id="name" required/></label><br>
            <label>Zugang:
                <select id="access">
                    <option value="Öffentlich">Öffentlich</option> 
                    <option value="Privat">Privat</option>
                </select>
            </label><br>
            <label>Art:
                <select id="type">
                    <option value="Outdoor">Outdoor</option> 
                    <option value="Indoor">Indoor</option>
                </select>
            </label><br>
            <label>Anzahl Spielfelder: <input type="number" id="fields" min="1" max="1000" required/></label><br>
            <label>Notiz (optional): <input type="text" id="notes" maxlength="255"/></label><br>
            <button id="saveMarkerButton">Marker speichern</button> 
        </div> 
    `;
    L.popup().setLatLng(e.latlng).setContent(formHtml).openOn(map);
    setTimeout(() => {
        document.getElementById('saveMarkerButton').addEventListener('click', () => {
            saveMarker(e.latlng.lat, e.latlng.lng, map, newIcon);
        });
    }, 100);
}

// Marker in Datenbank speichern
export function saveMarker(lat, lng, map, newIcon) {
    const name = document.getElementById('name').value;
    const access = document.getElementById('access').value;
    const type = document.getElementById('type').value;
    const fields = document.getElementById('fields').value;
    const notes = document.getElementById('notes').value;

    if (!name) {
        alert("Bitte geben Sie einen Namen ein.");
        return;
    }
    if (fields < 1 || fields > 1000) {
        alert("Die Anzahl der Spielfelder muss zwischen 1 und 1000 liegen.");
        return;
    }

    const markerData = { name, access, type, fields, lat, lng, notes };

    fetch('/apiPlaceRoute/places/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(markerData)
    })
    .then(response => response.json())
    .then(data => {
        const markerId = data.id;

        const content = `
            <div class="markerContent">
                <label><b>Name:</b></label> <span>${name}</span><br>
                <label><b>Zugang:</b></label> <span>${access}</span><br>
                <label><b>Art:</b></label> <span>${type}</span><br>
                <label><b>Geokoordinaten:</b></label> <span>${lat.toFixed(2)}, ${lng.toFixed(2)}</span><br>
                <label><b>Anzahl Spielfelder:</b></label> <span>${fields}</span><br>
                <label><b>Notiz:</b></label> <span>${notes}</span><br>
                <button id="startGameButton" onclick="startLocalGame(${markerId})">Partie starten</button>
                <button id="deleteMarkerButton" onclick="deleteMarker(${markerId})">Löschen</button>
            </div>
        `;

        const marker = L.marker([lat, lng], { icon: newIcon }).addTo(map);
        marker.bindPopup(content).openPopup();
    })
    .catch(error => console.error('Fehler beim Speichern des Markers:', error));
}

// Click-Funktion zur Map hinzufügen
export function setupMapEventListeners(map, newIcon) {
    map.on('click', (e) => onMapClick(e, map, newIcon));
}

// Map an neue Fenstergröße anpassen
export function resizeMap(map) {
    const mapDiv = document.getElementById('map');
    mapDiv.style.width = window.innerWidth + 'px';
    mapDiv.style.height = (window.innerHeight * 0.9) + 'px';
    map.invalidateSize();
}

// Marker von Map und Datenbank löschen
export function deleteMarker(id, map) {
    fetch(`/apiPlaceRoute/places/delete/${id}`, { method: 'DELETE' })
        .then(response => response.json())
        .then(data => {
            console.log('Marker gelöscht', data);

            map.eachLayer(layer => {
                if (layer instanceof L.Marker && layer._leaflet_id === id) {
                    map.removeLayer(layer);
                }
            });

            document.getElementById('showMap').click();
        })
        .catch(error => console.error('Fehler beim Löschen des Markers:', error));
}

// Partie mit Referenz auf den genutzen Platz starten
export function startLocalGame(id) {
    window.location_id = id;
    console.log("START WITH ID", window.location_id);
    document.getElementById('showGame').click();
}
