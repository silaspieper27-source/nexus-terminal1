# Quick Setup Guide - Nexus Terminal

## Step 1: Install Dependencies

```bash
cd /workspaces/nexus-terminal1
npm install
```

## Step 2: Verify Android Setup

Ensure you have Android SDK 34 installed:
```bash
# Check ANDROID_HOME is set
echo $ANDROID_HOME

# If not set, add to ~/.bashrc or ~/.zshrc:
export ANDROID_HOME=~/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
```

## Step 3: Build APK (Local)

```bash
npm run build-android
```

Output APK: `android/app/build/outputs/apk/release/app-release.apk`

## Step 4: Install on Device

```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

## Step 5: Set as Default Launcher

1. Open Settings → Apps → Default apps
2. Select "Home app" or equivalent
3. Choose "Nexus Terminal"
4. Press Home button to launch

## For GitHub Actions CI Build

Simply push to `main`:
```bash
git add .
git commit -m "Initial Nexus Terminal setup"
git push origin main
```

The workflow will run and generate an APK artifact available in the workflow results.

---

## Troubleshooting

**adb not found?**
```bash
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

**Gradle build fails?**
```bash
cd android
./gradlew clean build
cd ..
npm run build-android
```

**Module not found errors?**
```bash
npm run clean  # Removes node_modules and reinstalls
```

---

For full documentation, see [README.md](README.md).
