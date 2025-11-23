// INITIAL MAP
let map = L.map("map").setView([42.87, 74.59], 13);

// Light mode tiles
const lightTiles = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    { maxZoom: 19 }
);

// Dark mode tiles
const darkTiles = L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    { maxZoom: 19 }
);

// default: light
lightTiles.addTo(map);

// Elements
const coordsBox = document.getElementById("coords");
const accuracyBox = document.getElementById("accuracy");
const statusBox = document.getElementById("status");
const searchInput = document.getElementById("searchInput");

// Tracking
let userMarker = null;
let watchID = null;

// BUTTONS
document.getElementById("btnLocate").onclick = () => startTracking();
document.getElementById("btnStop").onclick = () => stopTracking();
document.getElementById("btnCopy").onclick = () => copyCoords();
document.getElementById("btnCenter").onclick = () => centerOnUser();
document.getElementById("searchBtn").onclick = () => searchAddress();
document.getElementById("themeSwitch").onchange = () => toggleTheme();

// CLICK ON MAP — add marker
map.on("click", (e) => {
    L.marker([e.latlng.lat, e.latlng.lng]).addTo(map);
});

// GEOLOCATION
function startTracking() {
    if (!navigator.geolocation) {
        statusBox.innerText = "Геолокация не поддерживается";
        return;
    }

    statusBox.innerText = "Определяю…";

    watchID = navigator.geolocation.watchPosition(
        positionSuccess,
        positionError,
        { enableHighAccuracy: true }
    );
}

function positionSuccess(pos) {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const acc = pos.coords.accuracy;

    coordsBox.innerText = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    accuracyBox.innerText = acc.toFixed(1);
    statusBox.innerText = "Готово";

    if (!userMarker) {
        userMarker = L.marker([lat, lng]).addTo(map);
    } else {
        userMarker.setLatLng([lat, lng]);
    }
}

function positionError(err) {
    statusBox.innerText = "Ошибка: " + err.message;
}

function stopTracking() {
    if (watchID) {
        navigator.geolocation.clearWatch(watchID);
        watchID = null;
        statusBox.innerText = "Слежение остановлено";
    }
}

function centerOnUser() {
    if (userMarker) map.setView(userMarker.getLatLng(), 16);
}

function copyCoords() {
    navigator.clipboard.writeText(coordsBox.innerText);
    statusBox.innerText = "Скопировано!";
}

// SEARCH FUNCTION
function searchAddress() {
    const query = searchInput.value.trim();
    if (!query) return;

    fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`)
        .then(res => res.json())
        .then(data => {
            if (data.length === 0) {
                statusBox.innerText = "Ничего не найдено";
                return;
            }

            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);

            map.setView([lat, lon], 16);
            L.marker([lat, lon]).addTo(map);

            statusBox.innerText = "Найдено!";
        })
        .catch(() => {
            statusBox.innerText = "Ошибка поиска";
        });
}

// THEME SWITCH
function toggleTheme() {
    const isDark = document.getElementById("themeSwitch").checked;

    if (isDark) {
        map.removeLayer(lightTiles);
        darkTiles.addTo(map);
    } else {
        map.removeLayer(darkTiles);
        lightTiles.addTo(map);
    }
}
