// This is the service worker file for push notifications.
// It should be placed in the `public` directory of your React app.

/* eslint-disable no-restricted-globals */

console.log('Service Worker loaded...');

self.addEventListener('push', (e) => {
  const data = e.data?.json() || { title: 'New Notification', body: 'You have a new update!' };

  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/logo192.png', // Path to your app's icon
      data: {
        url: data.url || self.location.origin, // URL to open when notification is clicked
      },
    })
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const urlToOpen = e.notification.data.url || self.location.origin;

  e.waitUntil(
    clients.openWindow(urlToOpen)
  );
});

// Optional: Basic caching for PWA features (beyond push notifications)
// self.addEventListener('install', (event) => {
//   event.waitUntil(
//     caches.open('my-cache-v1').then((cache) => {
//       return cache.addAll([
//         '/',
//         '/index.html',
//         '/static/js/bundle.js',
//         // Add other critical assets to cache
//       ]);
//     })
//   );
// });

// self.addEventListener('fetch', (event) => {
//   event.respondWith(
//     caches.match(event.request).then((response) => {
//       return response || fetch(event.request);
//     })
//   );
// });
