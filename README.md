# 12TH Travel App

React Native Expo app for the Mobile Commerce 12th project, built for Scenario B: Travel App only.

## Stack

- React Native with Expo Managed Workflow SDK 50+
- React Navigation v6
- Supabase Auth, PostgreSQL, Storage, and Realtime
- Context API state management
- JavaScript

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

3. Add your Supabase URL and anon key to `.env`.

4. In Supabase, open SQL Editor and run:

   ```sql
   -- Paste supabase/schema.sql
   ```

5. Enable Google OAuth in Supabase Authentication if you want the Google sign-in button to work. Add these redirect URLs:

   ```text
   twelfthtravel://
   exp://127.0.0.1:8081
   exp://localhost:8081
   ```

6. Start the app:

   ```bash
   npm start
   ```

The app also runs in demo mode if `.env` is missing, so you can test the screens before connecting Supabase.

## Travel Requirements Covered

| # | Requirement | Screen / Implementation |
|---|---|---|
| 1 | User Authentication | `AuthScreen`, Supabase email/password and Google OAuth |
| 2 | Destination Search | `DestinationSearchScreen`, Supabase search with autocomplete |
| 3 | Interactive Map | `InteractiveMapScreen`, destination, hotel, attraction markers |
| 4 | GPS Navigation | `GpsNavigationScreen`, live location and native turn-by-turn launch |
| 5 | Trip Photo Album | `PhotoAlbumScreen`, camera capture, media library, Supabase Storage |
| 6 | Offline Maps Cache | `OfflineMapsScreen`, map tile download with Expo FileSystem |
| 7 | Flight / Hotel Booking | `BookingScreen`, packages and booking persistence |
| 8 | Itinerary Planner | `ItineraryScreen`, day/time/activity planning |
| 9 | Weather Integration | `WeatherScreen`, Open-Meteo fetch with network check |
| 10 | Currency Converter | `CurrencyScreen`, cached exchange rates for offline conversion |
| 11 | Boarding Pass Scanner | `BoardingScannerScreen`, QR/barcode scan and flight autofill |
| 12 | Emergency SOS | `EmergencySosScreen`, cellular info and one-tap phone links |
| 13 | Travel Journal | `JournalScreen`, rich-text style entries, location tags, photos |
| 14 | Push Trip Reminders | `RemindersScreen`, local notifications |
| 15 | Document Vault | `DocumentVaultScreen`, document picker and Supabase Storage |
| 16 | Peer Travel Reviews | `ReviewsScreen`, reviews with Supabase Realtime |
| 17 | Augmented Reality Finder | `ArFinderScreen`, camera overlay and magnetometer labels |
| 18 | Low-Battery Travel Mode | `ThemeContext`, automatic minimal UI below 20% battery |
| 19 | Share Itinerary | `ShareItineraryScreen`, PDF export and native share sheet |
| 20 | Multi-language Support | `i18n-js`, device locale detection and EN/ES/AR UI strings |

## Notes For Submission

- Do not commit `.env`; use `.env.example` only.
- Include `supabase/schema.sql` as the SQL schema dump.
- Record the demo video after signing in and opening every feature tile from the dashboard.
- Use `docs/FEATURE_CHECKLIST.md` as the completed checklist.
