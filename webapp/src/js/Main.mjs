var L = require('leaflet');

//falls auf mehrere .mjs Dateien aufgeteilt wird, hier importieren sonst funktioniert das js script in .json nicht

document.getElementById('showMap').addEventListener('click', 
    function() 
    { 
        document.getElementById('content').innerHTML = 
        '<div id="map" style="height: 400px;"></div>'; 
        
        var map = L.map('map').setView([51.505, -0.09], 13); 
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);

        var LeafIcon = L.Icon.extend({
            options: {
                shadowUrl: 'https://leafletjs.com/examples/custom-icons/leaf-shadow.png',
                iconSize:     [38, 95], // size of the icon
                shadowSize:   [50, 64], // size of the shadow
                iconAnchor:   [22, 94], // point of the icon which will correspond to marker's location
                shadowAnchor: [4, 62],  // the same for the shadow
                popupAnchor:  [-3, -76] // point from which the popup should open relative to the iconAnchor
            }
        });
    
        var greenIcon = new LeafIcon({iconUrl: 'https://leafletjs.com/examples/custom-icons/leaf-green.png'}),
            redIcon = new LeafIcon({iconUrl: 'https://leafletjs.com/examples/custom-icons/leaf-red.png'}),
            orangeIcon = new LeafIcon({iconUrl: 'https://leafletjs.com/examples/custom-icons/leaf-orange.png'});

        L.icon = function (options) {
                return new L.Icon(options);
        };

        L.marker([51.5, -0.09], {icon: greenIcon}).addTo(map).bindPopup("I am a green leaf.");
        L.marker([51.495, -0.083], {icon: redIcon}).addTo(map).bindPopup("I am a red leaf.");
        L.marker([51.49, -0.1], {icon: redIcon}).addTo(map).bindPopup("I am an red leaf.");

        /*
        // Funktion zum Hinzufügen eines Markers mit Notizen 
        function onMapClick(e) 
        {
            var note = prompt("Gib eine Notiz für diesen Marker ein:"); 
            if (note !== null && note.trim() !== "") 
            { 
                var marker = L.marker(e.latlng, {icon: greenIcon}).addTo(map);
                marker.bindPopup(note).openPopup();
            }
        }*/
       // Funktion zum Hinzufügen eines Markers mit Formular 
       function onMapClick(e) 
       { 
            var formHtml = 
            `    
            <div class="popup-form"> 
                <label>Name: <input type="text" id="name" /></label><br>
                <label>Zugang: 
                    <select id="access"> 
                        <option value="Oeffentlich">Öffentlich</option> 
                        <option value="Privat">Privat</option>
                    </select> 
                </label><br>
                <button onclick="saveMarker(${e.latlng.lat}, ${e.latlng.lng})">Speichern</button> 
            </div> 
            `; 
            var popup = L.popup().setLatLng(e.latlng).setContent(formHtml).openOn(map); 
        }
        // Funktion zum Speichern des Markers 
        window.saveMarker = function(lat, lng) 
        { 
            var name = document.getElementById('name').value; 
            var access = document.getElementById('access').value; 
            var content = 
            `
            <b>Name:</b> ${name}<br>
            <b>Zugang:</b> ${access}
            `; 
            var marker = L.marker([lat, lng]).addTo(map); 
            marker.bindPopup(content).openPopup(); 
            map.closePopup(); 
        }

        map.on('click', onMapClick);
    });


document.getElementById('showTable').addEventListener('click', 
    function() { document.getElementById('content').innerHTML = 
        `
        <table> 
            <tr><th>Name</th><th>Punkte</th></tr> 
            <tr><td>John</td><td>25</td></tr> 
            <tr><td>Jane</td><td>30</td></tr> 
        </table>
        `; 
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

