<p align="center">
  <img src="assets/app-icon/icon.png" width="96" alt="WidgetComposer logo">
</p>

<h1 align="center">WidgetComposer</h1>

<p align="center">
  Describe a widget in plain language, preview it, and add it to your Android home screen.
</p>

<p align="center">
  <img src="screenshots/shot-01-welcome.png" width="200"> <img src="screenshots/shot-02-onboarding-widgets.png" width="200"> <img src="screenshots/shot-03-onboarding-describe.png" width="200"> <img src="screenshots/shot-04-onboarding-customize.png" width="200">
</p>
<p align="center">
  <img src="screenshots/shot-05-onboarding-add.png" width="200"> <img src="screenshots/shot-06-home-compose.png" width="200"> <img src="screenshots/shot-07-profile.png" width="200"> <img src="screenshots/shot-08-connections.png" width="200">
</p>

## What it does

- Chat-style widget creation — describe what you want, refine it in conversation.
- Connect widgets to live data: GitHub, RSS/Atom feeds, public websites.
- Generate and edit artwork in Image Studio; use it as widget backgrounds.
- Save widgets to your account, add them to your home screen, refresh data.

## Quick start

```bash
npm ci
cp .env.example .env   # set EXPO_PUBLIC_API_URL to your reachable backend URL
npm start              # start Expo dev server
npm run android        # build & run on Android
```

> iOS runs the app shell only (no home-screen widget extension yet).

The app does not guess the backend host or port. Set `EXPO_PUBLIC_API_URL` in `.env` before starting Expo. For a physical device, use an address the phone can reach; for release builds, configure the repository Actions variable with the deployed HTTPS API URL. Optional request timeout overrides are documented in `.env.example`.

## Project layout

```
src/
  app/              Routes (Expo Router)
  components/ui/    Shared UI primitives
  client/           API client and generated contract
  config/           Runtime environment configuration
  features/
    chat/           Composer, messages, prompt parsing and presets
    home-screen/    Main screen and conversation orchestration
    widgets/        Preview, controls and home-screen widget operations
    onboarding/     Onboarding flow and pages
    session/        Local session persistence
  hooks/            Shared React hooks
  theme/            Design tokens and widget themes
  utils/            Shared helpers
modules/
  widget-runtime/   Kotlin widget module (Jetpack Glance)
```

## Dev checks

```bash
npm run lint
npx tsc --noEmit
```

## License

See [LICENSE](LICENSE).
