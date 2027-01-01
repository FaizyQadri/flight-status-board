# Flight Status Board

A flight tracker for Dubai International, built with Expo and TypeScript. One codebase runs on iOS, Android and web. It shows live-style departures and arrivals with colour-coded statuses, gate information and a watch list that survives restarts.

| Board                                           | Flight detail                                        | My Flights                                     | Notifications                                                   |
| ----------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------- |
| ![Departures board](docs/screenshots/board.png) | ![Flight detail](docs/screenshots/flight-detail.png) | ![My Flights](docs/screenshots/my-flights.png) | ![Notification preferences](docs/screenshots/notifications.png) |

| Airport map                                      | Seat map                                   | Offline, last known status                     |
| ------------------------------------------------ | ------------------------------------------ | ---------------------------------------------- |
| ![Airport map](docs/screenshots/airport-map.png) | ![Seat map](docs/screenshots/seat-map.png) | ![Offline board](docs/screenshots/offline.png) |

| Dark board                                     | Dark flight detail                                             | Dark seat map                                        |
| ---------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------- |
| ![Dark board](docs/screenshots/board-dark.png) | ![Dark flight detail](docs/screenshots/flight-detail-dark.png) | ![Dark seat map](docs/screenshots/seat-map-dark.png) |

**Web, two columns from 768px**

![Two-column board on web](docs/screenshots/web-board.jpg)

## Features

**Core**

- Departures and arrivals board with flight number, route, status, gate and scheduled time
- Colour-coded badges for on time, delayed, cancelled, boarding and landed
- Instant search by flight number, destination code, city or airport, plus status filters with live counts
- My Flights watch list saved in AsyncStorage
- Pull-to-refresh on iOS and Android, a refresh button everywhere, and auto-refresh every 30 seconds while the app is in the foreground
- Skeleton loaders on the first fetch, with separate loading, empty and error states
- One column on phones, two columns from 768px
- Notification preferences for delays, cancellations, boarding, gate changes and landings

**Bonus**

- SVG seat map: every free seat shows its number, and a bar names the chosen seat before it is saved, changed or removed. Selection closes when a flight is cancelled or has landed
- SVG airport map with terminal markers and the next flights for each terminal
- Offline support: the last known status is cached and clearly marked as possibly out of date
- Light and dark themes that follow the device, including while the app is open
- Short animations for feedback, which respect the system Reduce Motion setting
- Layouts that adapt to large text sizes

## Run it

Requirements: Node.js 24 and npm. Native builds also need Xcode for iOS or Android Studio for Android.

```bash
npm install
```

| Platform | Command           | Notes                                                       |
| -------- | ----------------- | ----------------------------------------------------------- |
| Web      | `npm run web`     | Opens in the browser                                        |
| iOS      | `npm run ios`     | Builds and opens the app in the iOS Simulator               |
| Android  | `npm run android` | Builds and opens the app on an emulator or connected device |

Expo SDK 58 needs a recent Xcode. If the iOS build stops with a Swift error inside `expo-modules-jsi`, update Xcode; version 26.2 is too old.

### Deep links

| Platform        | Link                                 |
| --------------- | ------------------------------------ |
| Web             | `http://localhost:8081/flight/FZ101` |
| iOS and Android | `flightapp://flight/FZ101`           |

```bash
xcrun simctl openurl booted flightapp://flight/FZ101
```

```bash
adb shell am start -a android.intent.action.VIEW -d flightapp://flight/FZ101
```

The `flightapp://` scheme belongs to the installed app, so it does not work inside Expo Go.

## Flight data

The brief offers a mock API or a local sample file. The mock endpoint returned a 404 page during development, so the app uses [`sample.json`](src/features/flights/data/sample.json) by default. It follows the exact shape given in the brief and contains 48 flights.

Fixed 2025 dates would leave the board permanently in the past. The sample source therefore keeps each flight's time of day, moves it to the current day and derives status changes from the clock: boarding opens, delays and cancellations are announced, gates change, departures leave (shown as Departed, with seat selection closed) and arrivals land. A delayed flight also carries its new estimated time, which is what reminders count back from. The result depends only on the flight and the time, so it is repeatable and testable.

To use a real endpoint that returns the same shape, copy `.env.example` to `.env`, set the URL and restart Expo:

```bash
EXPO_PUBLIC_FLIGHTS_API_URL=https://example.com/flights
```

Remote responses are validated and time out after 10 seconds. A failed request shows an error or the last known status. It never switches to sample data silently.

## Tests

```bash
npm test
```

```bash
npm run validate
```

`validate` runs the type check, lint, format check and all tests. GitHub Actions runs the same command on every push to `main`.

| Required test                                                         | File                                                                                  |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Status badge shows the correct colour and label for all five statuses | [`FlightStatusBadge.test.tsx`](__tests__/features/flights/FlightStatusBadge.test.tsx) |
| Watch list toggles, persists to AsyncStorage and rehydrates on reload | [`watchlistStore.test.ts`](__tests__/features/watchlist/watchlistStore.test.ts)       |

The other suites cover search and sorting, response validation, request errors, caching, the status simulation, notification rules, both maps, saved seats, and complete screen flows including the 768px breakpoint.

## Project structure

```text
src/
  app/                 Expo Router screens and navigation
  features/
    flights/           Data source, store, board and status components
    watchlist/         Persisted watch list
    notifications/     Preferences, permission and alert rules
    airport-map/       Terminal map
    seat-map/          Seat map and saved seats
  shared/              Theme, storage, hooks and reusable components
__tests__/             Tests, mirroring the source folders
```

## Technical decisions

### State management: Zustand

Flights, the watch list, saved seats and notification preferences are read by several screens and by background logic outside React. Zustand lets each component subscribe only to the value it needs, so starring one flight does not re-render every card, which a single Context value would do. It also has built-in persistence and stores that can be tested without rendering. Search text, filters and a seat that is not saved yet stay in local component state because no other screen needs them.

### Component architecture

Code is grouped by feature. Routes in `src/app` compose screens, features own their data and UI, and `shared` holds code with no flight logic of its own beyond the status colours. Business rules such as filtering, validation, status changes and alerts are pure functions, separate from the components. `FlightCard` is memoised and the board uses a virtualised `FlatList`.

### Reusable components

Screens are assembled from a small set of shared parts. `Screen` provides the header, scrolling, content width and footer. `AppText`, `Card`, `Button`, `IconButton`, `FilterChip` and `SegmentedControl` cover most of the remaining UI, and `PressableScale` gives everything that can be pressed the same feedback.

Shared behaviour lives in hooks such as `useTheme` and `useSeatSelection`, not in higher-order components. Hooks keep props explicit and fully typed and add no wrapper layers. Persisted stores share one `createPersistOptions` helper, so validation and error reporting work the same way in each.

### Theme, icons and motion

Components read colours from `useTheme`, so both themes come from one typed palette. Icons are SVG, so they look the same on iOS, Android and web. Text uses each platform's own system font. Animations run on Reanimated, outside the JavaScript thread on iOS and Android.

### Persistence

| Data                     | When the app restarts                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------- |
| Watch list               | Restored; stored per dated flight (number + date), so it does not carry to the next day |
| Notification preferences | Restored and merged with defaults                                                       |
| Saved seats              | Restored, one per dated flight, so a seat does not carry to the next day                |
| Last flight response     | Shown immediately with its time, then refreshed                                         |

Stored data is versioned and validated before use, so a corrupt entry cannot crash the app. A failed read does not overwrite what is on the device, and a failed write is reported to the user.

### Refresh and errors

Auto-refresh, pull-to-refresh and the refresh button share one in-flight request, so they never fetch twice at once. If a refresh fails, existing flights stay visible with a notice. The notice also appears when data is more than 90 seconds old.

### Notifications

The app compares each refresh with the previous one and sends local notifications only for watched flights and enabled categories. On iOS and Android it also schedules reminders before the flight time, using the estimated time once a delay is known. On web, alerts pause while the tab is hidden, because refreshes only run while the tab is visible; they resume when you return to the tab. Permission is requested when the user turns notifications on, not at launch.

## Known limits

- Status alerts are sent only while the app is running, because detecting a change needs a refresh. Alerts for a closed app would need a push server. Scheduled reminders still arrive on iOS and Android.
- The seat map and airport map are illustrative. The data has no seat or map information.
- A departure is shown as Departed once its scheduled (or estimated, if delayed) time has passed, even if a data source still reports it as on time or delayed.
- Times are shown in Dubai time (GMT+4) on every device.
