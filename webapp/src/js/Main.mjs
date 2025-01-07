var L = require('leaflet');

//falls auf mehrere .mjs Dateien aufgeteilt wird, hier importieren sonst funktioniert das js script in .json nicht

document.getElementById('showMap').addEventListener('click', 
    function() 
    { 
        document.getElementById('content').innerHTML = 
        '<div id="map" style="height: 400px;"></div>'; 
        
        var map = L.map('map').setView([51.505, -0.09], 13); 
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    }); 

document.getElementById('showTable').addEventListener('click', 
    function() { document.getElementById('content').innerHTML = 
        `<table> 
            <tr><th>Name</th><th>Punkte</th></tr> 
            <tr><td>John</td><td>25</td></tr> 
            <tr><td>Jane</td><td>30</td></tr> 
        </table>`; 
    });


