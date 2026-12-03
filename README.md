# Package Reminder PWA

Simple Progressive Web App for package reminders with notifications.

## Features
- Add package name + optional tracking number + reminder time
- Local storage for reminders
- Browser notifications
- Service worker for offline + background notification handling
- Works as PWA when added to Home Screen on Android

## How to use
1. Open the site (or download files and serve locally)
2. Click "Enable Notifications" and allow
3. Add a reminder
4. On Android: Add to Home Screen for best background notification support
5. Test with "Test Notification Now"

## Notes
- Pure local scheduled notifications while fully closed have limitations in browsers without a push server.
- For production reliability (true remote push when app is completely closed), integrate Firebase Cloud Messaging or a Web Push server with VAPID keys.
- This version works great for testing and short-term reminders, and demonstrates the full PWA + notification flow.

Created for Kyle Richards.
