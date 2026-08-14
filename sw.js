const CACHE_NAME = "zombie-night-survival-v1";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./css/style.css",

    "./js/storage.js",
    "./js/audio.js",
    "./js/particles.js",
    "./js/map.js",
    "./js/weapon.js",
    "./js/bullet.js",
    "./js/player.js",
    "./js/zombie.js",
    "./js/powerups.js",
    "./js/coins.js",
    "./js/score.js",
    "./js/waves.js",
    "./js/collision.js",
    "./js/controls.js",
    "./js/mobileControls.js",
    "./js/ui.js",
    "./js/game.js",
    "./js/main.js"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(FILES_TO_CACHE))
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                .filter(key => key !== CACHE_NAME)
                .map(key => caches.delete(key))
            )
        )
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        })
    );
});