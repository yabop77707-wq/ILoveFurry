# ILoveFurry — Android City Rampage

An original mobile-first 3D city-destruction game prototype. It uses original procedural visuals and does not include Pawperty Damage proprietary models, textures, audio, code, or other protected assets.

## Publish the game (one-time GitHub setting)

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and wait for **Deploy Android web game** to finish successfully.
4. Open the Pages URL shown in the deployment and use your Android browser's **Add to Home screen** command.

This setting must be enabled by the repository owner. The workflow cannot enable Pages itself when GitHub blocks that permission for the Actions token.

## Controls
- Drag the virtual joystick to move.
- Tap **SMASH** to hit nearby buildings and vehicles.
- Desktop testing: WASD or arrow keys.

## Current gameplay
- Third-person 3D camera and mobile touch controls.
- Procedurally generated city blocks, roads, trees, windows and cars.
- Original purple monster character with animated arms.
- Building damage, destruction debris, score and cash rewards.
- PWA shell caching for faster repeat launches.

## Build status and limitations
This is currently a browser-based Android-installable PWA, not a native APK. Three.js is loaded from a CDN, so the first game launch needs an internet connection. A native APK still requires an Android packaging workflow and signing configuration.

All current visuals are generated procedurally. A higher-fidelity game needs original commissioned or user-owned character/environment models, animation clips, sound, and detailed gameplay references.
