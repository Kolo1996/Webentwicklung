var L = require('leaflet');

//falls auf mehrere .mjs Dateien aufgeteilt wird, hier importieren sonst funktioniert das js script in .json nicht

document.getElementById('showMap').addEventListener('click', 
    function() 
    { 
        document.getElementById('content').innerHTML = 
        '<div id="map" style="height: 400px;"></div>'; 
        
        var map = L.map('map').setView([51.505, -0.09], 13); 
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);

        
        var popup = L.popup();

        function onMapClick(e) {
            popup
                .setLatLng(e.latlng)
                .setContent("You clicked the map at " + e.latlng.toString())
                .openOn(map);
        }

        map.on('click', onMapClick);

        var LeafIcon = L.Icon.extend({
            options: {
                shadowUrl: 'https://leafletjs.com/examples/custom-icons/leaf-shadow.png',
                iconSize:     [38, 95],
                shadowSize:   [50, 64],
                iconAnchor:   [22, 94],
                shadowAnchor: [4, 62],
                popupAnchor:  [-3, -76]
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

