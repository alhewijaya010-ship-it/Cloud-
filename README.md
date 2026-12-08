# CloudPhone: LiveKit backend and APK

The Android app is currently a UI preview. This repository now includes a starter LiveKit token service and a self-hosted LiveKit deployment configuration. It does **not** create or operate a cloud Android emulator: a separate Android VM/automation service must join the LiveKit room and publish its screen, and a production authentication provider must protect session creation.

## Run the backend locally

1. Install Docker Engine and Docker Compose on a Linux host with a public IP.
2. Copy `.env.example` to `.env`. Set a real `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_URL` and a long random `SESSION_API_KEY`. Use the same key and secret in `livekit.yaml`.
3. For development, keep the backend bound to localhost as configured. Do not expose the token endpoint publicly without user authentication, rate limiting, and HTTPS.
4. Open the required LiveKit ports in the host firewall: TCP 7880/7881 and UDP 50000-50100. Configure DNS/TLS and a public LiveKit URL for internet use.
5. Run `docker compose up -d --build` and check `curl http://127.0.0.1:3000/health`.
6. Request a room token with `POST /api/sessions` and header `X-Session-API-Key`. The response contains LiveKit URL, token, and room name. Never ship the API secret or session API key in the APK.

The included server is a development starter. Before production, replace the shared-key check with real user authentication and authorization, add rate limiting, CORS restrictions, persistent session lifecycle management, and TLS termination. LiveKit keys in `.env` and `livekit.yaml` must match.

## Build the debug APK

The GitHub Actions workflow builds the current Android preview and uploads `cloudphone-debug-apk` when run manually or after a push to `main`. A debug APK can also be built with `gradle assembleDebug` in an Android/Gradle environment. The APK currently does not connect to a LiveKit room; adding a server address alone is insufficient. The app needs a supported LiveKit Android SDK integration and a real cloud Android publisher before remote video/control works.

## What is still needed for a real cloud phone

- A cloud Android emulator/VM service with a screen-capture publisher and input-control agent.
- Authenticated API for allocating, stopping, and authorizing virtual devices.
- Android LiveKit room connection and video rendering, plus secure remote input signaling.
- Production TLS, firewall, monitoring, cleanup, and abuse protection.
