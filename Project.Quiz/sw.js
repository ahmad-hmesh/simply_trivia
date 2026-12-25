// =====================================================
//  DAILY QUIZ - sw.js  (service worker, keep it in the project ROOT)
//  1. Offline: files are saved, and used when there is no internet
//  2. Push: shows a notification even when the app is closed
// =====================================================

const CACHE = "daily-quiz-v1";

// Paths are relative to this file (the project root)
const FILES = [
  "./",
  "greeting.html",
  "style.css",
  "script.js",
  "questions.json",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "second.layer/difficulty.html",
  "second.layer/levelPages/easy.html",
  "second.layer/levelPages/medium.html",
  "second.layer/levelPages/resultPage/quizresult.html"
];

// Save the files. A missing file does not stop the others.
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(FILES.map(file => cache.add(file))))
      .then(() => self.skipWaiting())
  );
});

// Delete old caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Internet first (so edits show up), saved copy when offline
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});

// A push arrived from the server: show the notification
self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { /* plain text */ }

  event.waitUntil(
    self.registration.showNotification(data.title || "Daily Quiz", {
      body: data.body || "Your daily quiz is ready! اختبارك اليومي جاهز!",
      icon: "icons/icon-192.png",
      badge: "icons/icon-192.png",
      tag: "daily-quiz",                          // replaces the old one, no pile-up
      data: { url: data.url || "greeting.html" }
    })
  );
});

// The user tapped the notification: open or focus the app
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data.url, self.registration.scope).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(windows => {
      for (const client of windows) {
        if (client.url.startsWith(self.registration.scope) && "focus" in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
