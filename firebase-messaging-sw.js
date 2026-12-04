importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAl4M0LLw3ZV0YPXZQ3ZyAV5GDt3tJbM9Y",
  authDomain: "coopresenha-1aee8.firebaseapp.com",
  projectId: "coopresenha-1aee8",
  storageBucket: "coopresenha-1aee8.firebasestorage.app",
  messagingSenderId: "745350586091",
  appId: "1:745350586091:web:d2b3e60bfecfe5ffa5a8ae"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
  const data = payload.data || {};
  self.registration.showNotification(data.title || "CoopResenha", {
    body: data.body || "Você recebeu uma nova mensagem.",
    data: { url: data.url || "https://rikcat012359.github.io/CoopResenha/" }
  });
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = event.notification.data && event.notification.data.url
    ? event.notification.data.url
    : "https://rikcat012359.github.io/CoopResenha/";
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(target);
        return;
      }
    }
    if (clients.openWindow) await clients.openWindow(target);
  })());
});
