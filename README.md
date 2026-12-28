# ILoveFurry — Android City Rampage

An original mobile-first 3D city-destruction game prototype. It uses original procedural visuals and does not include Pawperty Damage proprietary models, textures, audio, code, or other protected assets.

## Download the Android APK

1. Open the **Actions** tab in this repository.
2. Select **Build Android APK** and open the latest successful run.
3. At the bottom of the run page, download the **ILoveFurry-Android-APK** artifact.
4. Extract the ZIP on your Android phone and install `app-debug.apk`. Android may ask you to allow installation from that source.

The workflow builds a debug APK automatically on every push to `main`, and can also be started manually from the Actions tab. This debug APK is suitable for testing and direct installation; it is not a Play Store release-signed APK.

## Publish the browser version (optional)

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and wait for **Deploy Android web game** to finish successfully.
4. Open the Pages URL shown in the deployment and use your Android browser's **Add to Home screen** command.

This setting must be enabled by the repository owner. The workflow cannot enable Pages itself when GitHub blocks that permission for the Actions token.

## Controls
- Drag the virtual joystick to move.
- Tap **SMASH** to hit nearby buildings and vehicles.
- Tap **JUMP** to jump.
- Desktop testing: WASD or arrow keys.

## Current gameplay
- Third-person 3D camera and mobile touch controls.
- Procedurally generated city blocks, roads, trees, windows and cars.
- Original purple monster character with animated arms.
- Building damage, destruction debris, score and cash rewards.
- Shop with boxing gloves and rubber boots.
- PWA shell caching for faster repeat launches.

## Technical notes
The Android APK wraps the same web game in a native Android WebView using Capacitor. Three.js is currently loaded from a CDN, so the first game launch needs an internet connection. The generated APK is a debug build; a separate release-signing setup is required before Play Store distribution.
