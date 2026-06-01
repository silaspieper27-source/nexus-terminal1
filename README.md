# Nexus Terminal - Android Launcher App

A React Native launcher app (home screen replacement) for Android that provides a pure terminal interface. Nexus Terminal is keyboard-first, displays live system information, and allows launching apps via simple commands.

**Target Device:** Samsung Galaxy A52 (Android 12+)  
**UI Theme:** Black background with white LED-like lines (monospace font)  
**Input:** Keyboard-only (no touch gestures except tapping to focus)

---

## Features

- **Boot Animation:** Animated bar-chart spectrum that plays on cold start and when set as default launcher
- **Live System Info:** Real-time CPU, RAM, battery, WiFi SSID, IP address, uptime, and clock
- **Terminal Prompt:** `silas@nexus:~$ █` with blinking cursor
- **App Launching:** 
  - Command `1` → List installed games
  - Command `2` → List all user apps
  - Command `3` → Open Android Settings
  - Command `0` → Power menu (lock, reboot, shutdown, sleep)
  - Shortcuts: `6`=Brawl Stars, `7`=Roosterinfo, `8`=WhatsApp, `9`=Phone dialer
- **Command History:** Last 20 commands scrollable
- **Responsive UI:** Prompt stays above soft keyboard

---

## Project Structure

```
nexus-terminal1/
├── android/                          # Android native project
│   ├── app/
│   │   ├── build.gradle
│   │   └── src/main/
│   │       ├── AndroidManifest.xml
│   │       ├── java/com/nexusterminal/
│   │       │   ├── MainActivity.java           # React Activity
│   │       │   ├── MainApplication.java        # App init + module registration
│   │       │   ├── CpuRamModule.java           # Native module for /proc/stat, /proc/meminfo
│   │       │   ├── AppListModule.java          # Get apps and launch intent
│   │       │   └── DeviceAdminReceiver.java    # Device admin for lock/reboot/sleep
│   │       └── res/
│   │           └── xml/device_admin_sample.xml # Device admin policies
│   ├── build.gradle                  # Root Gradle
│   ├── settings.gradle
│   ├── gradle/wrapper/gradle-wrapper.properties
│   └── gradlew, gradlew.bat          # Gradle wrapper scripts
├── src/
│   └── components/
│       ├── BootAnimation.js          # Bar-chart spectrum animation
│       ├── InfoBanner.js             # Live system info display
│       └── Terminal.js               # Terminal UI and command handler
├── App.js                            # Root component
├── index.js                          # React Native entry point
├── package.json
├── .github/workflows/build.yml       # GitHub Actions CI for APK build
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js 18+** and npm
- **Android SDK** (API 28+) and **Android NDK** (version 25.1+)
- **Java Development Kit (JDK) 11+**
- **Gradle** (included via wrapper)
- Git

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/silaspieper27-source/nexus-terminal1.git
   cd nexus-terminal1
   ```

2. **Install npm dependencies:**
   ```bash
   npm install
   ```

3. **Prepare Android (one-time setup):**
   ```bash
   cd android
   chmod +x gradlew
   ./gradlew clean build
   cd ..
   ```

---

## Building & Running

### Local APK Build

```bash
npm run build-android
```

The release APK will be generated at:
```
android/app/build/outputs/apk/release/app-release.apk
```

### Local Development (with running emulator or device)

```bash
npm start              # Start Metro bundler in one terminal
npm run android        # Build and run on device/emulator in another
```

---

## GitHub Actions Workflow

The project includes a CI workflow (`.github/workflows/build.yml`) that automatically builds a release APK on every push to `main`:

1. Checks out code
2. Sets up Node.js 18
3. Installs dependencies
4. Builds release APK via `./gradlew assembleRelease`
5. Uploads APK as a workflow artifact

**To use:**
- Push to `main` branch
- GitHub Actions runs the build
- Download the APK from the workflow run artifacts

---

## Required Permissions

The app requests the following Android permissions (all required to function):

- `ACCESS_FINE_LOCATION` — For WiFi SSID detection
- `ACCESS_WIFI_STATE` — To read connected WiFi network name
- `INTERNET` — For general connectivity
- `BIND_DEVICE_ADMIN` — To enable lock/reboot/sleep functions

**Granting permissions:**
- Location and WiFi permissions are requested at runtime (Android 6.0+)
- Device Admin: User must manually enable in **Settings → Apps → Special app access → Device admin apps** after first install

---

## Setting as Default Launcher

After installing the APK:

1. Open **Settings** → **Apps** → **Default apps** (or **Home app**, depending on OEM)
2. Select **Nexus Terminal** as the default launcher
3. Press Home button to verify it launches Nexus Terminal
4. Boot animation will play on first launch

---

## Configuration

### Changing App Shortcuts

Shortcuts are hardcoded in [Terminal.js](src/components/Terminal.js) lines ~82–91. To modify:

1. Edit `src/components/Terminal.js`
2. Change the package name in the `if(trimmed === '6')` block (and similar for 7, 8, 9)
3. Rebuild and install

Example: Change Brawl Stars (6) to Discord:
```javascript
if(trimmed === '6'){
  if(AppListModule) await AppListModule.launchApp('com.discord');
  return;
}
```

### WiFi SSID Not Showing?

If WiFi SSID shows blank:
- Ensure location permission is granted in Settings
- On some Android versions, WiFi location permission requires fine location enabled globally
- As fallback, `react-native-wifi-reborn` may need additional configuration

---

## Native Modules

### CpuRamModule.java

Reads `/proc/stat` and `/proc/meminfo` to expose:
- `getCpuUsage()` → CPU usage percentage
- `getMemInfo()` → RAM used/total in bytes

**Registration:** See `MainApplication.java` for how modules are registered in React Native.

### AppListModule.java

Provides:
- `getInstalledApps(boolean onlyGames)` → Array of installed apps
- `launchApp(String packageName)` → Launch app by package name
- `launchByIndex(int index)` → Launch app by list index (placeholder)

### DeviceAdminReceiver.java

Enables device admin privileges for lock/reboot/sleep. Currently defined but not fully wired; future enhancement for power menu commands.

---

## Troubleshooting

### APK won't install
- Ensure you're targeting Android 12+ (API 31+)
- Clear old builds: `cd android && ./gradlew clean && cd ..`
- Reinstall dependencies: `npm run clean`

### App crashes on startup
- Check Logcat for native module errors:
  ```bash
  adb logcat | grep com.nexusterminal
  ```
- Ensure `MainApplication.java` is properly registering native modules

### Command not executing
- Verify AppListModule is properly registered
- Check if app has required permissions (Settings → Apps → Nexus Terminal → Permissions)

### WiFi SSID or IP not showing
- Grant Location permission at runtime
- On some devices, WiFi state requires Location permission enabled

---

## Development Notes

### Adding New Commands

1. Edit `src/components/Terminal.js` in the `runCommand()` function
2. Add a new `if(trimmed === 'X')` block
3. Rebuild with `npm run android` or `npm run build-android`

### Modifying the Boot Animation

Edit `src/components/BootAnimation.js`. Key parameters:
- `BAR_COUNT` — Number of bars
- `duration: 300, delay: i * 300` — Animation timing
- `width` interpolation — Bar width progression

### Changing UI Colors

All color values are hardcoded to black (#000000) and white (#FFFFFF) per spec. To modify:
- `styles.js` files contain `backgroundColor: '#000'`, `color: '#fff'`
- Change these values (not recommended, but possible)

---

## Security Considerations

- **Device Admin:** Request Device Admin privileges only when necessary. Users must explicitly grant this in Settings.
- **Permissions:** The app requests Location for WiFi; ensure users understand why this is needed.
- **Package Names:** Verify package names before adding shortcuts; users can modify `Terminal.js` and rebuild if needed.

---

## Future Enhancements

- [ ] Power menu fully functional (lock, reboot, shutdown, sleep)
- [ ] Volume key navigation through app lists
- [ ] WiFi SSID filtering and display
- [ ] Custom app shortcut configuration via JSON file
- [ ] Dark mode toggle (already supports dark theme)
- [ ] App search/filter in app list
- [ ] Terminal themes

---

## License

MIT License (or specify your license)

---

## Support

For issues or feature requests, open an issue on [GitHub](https://github.com/silaspieper27-source/nexus-terminal1/issues).

**Author:** Silas Pieper  
**Repository:** https://github.com/silaspieper27-source/nexus-terminal1