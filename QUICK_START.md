# Quick Start Guide - Desktop Application

## From Zero to Desktop App in 3 Steps

### Step 1: Build the Application
```bash
npm run electron:build
```

⏱️ **Time**: ~30-60 seconds  
📁 **Output**: `release/` folder

### Step 2: Locate Your Executable
Navigate to the `release/` folder. You'll find:
- `Job Application Tracker-1.0.0-portable.exe` ← **Start here!**
- `Job Application Tracker-1.0.0-x64.exe` (installer version)

### Step 3: Run It!
Double-click `Job Application Tracker-1.0.0-portable.exe`

**First Launch Notes**:
- Windows SmartScreen may warn about unsigned app
  → Click "More info" → "Run anyway"
- Windows Firewall may ask for network permission
  → Click "Allow" (needed for Firebase)

---

## What You Get

✅ **Native Desktop Application**
- Runs like any Windows program
- Icon in taskbar
- Window controls (minimize, maximize, close)
- No browser needed

✅ **No Installation Required** (portable version)
- Single .exe file
- Run from anywhere (desktop, USB, network drive)
- No registry changes
- No admin privileges needed

✅ **Full Application Features**
- Track job applications
- View insights and statistics  
- Dark/light theme toggle
- Data synced to Firebase cloud

---

## Commands Reference

### Development (with auto-reload)
```bash
npm run electron:dev
```
Use this while coding. Changes reload automatically.

### Production Build (creates .exe files)
```bash
npm run electron:build
```
Use this when you want a double-clickable app.

### Quick Test Build (faster, no installer)
```bash
npm run electron:build:dir
```
Output: `release/win-unpacked/Job Application Tracker.exe`

---

## File Sizes

After building, expect:
- **Portable .exe**: ~150 MB
- **Installer .exe**: ~160 MB  
- **Unpacked folder**: ~200 MB

*Size includes Chromium browser engine (required by Electron)*

---

## Using Installer vs Portable

### Portable Version (Recommended for testing)
**File**: `Job Application Tracker-1.0.0-portable.exe`

**Pros**:
- ✅ No installation
- ✅ Run from any location
- ✅ Easy to share
- ✅ No admin needed

**Cons**:
- ❌ No Start Menu shortcut
- ❌ No desktop shortcut
- ❌ No automatic updates

### Installer Version (For permanent use)
**File**: `Job Application Tracker-1.0.0-x64.exe`

**Pros**:
- ✅ Desktop shortcut created
- ✅ Start Menu entry
- ✅ Proper Windows integration
- ✅ Uninstaller included

**Cons**:
- ❌ Requires installation step
- ❌ Installs to fixed location

---

## Troubleshooting

### "Windows protected your PC" message
This is Windows SmartScreen for unsigned apps (normal).
1. Click **"More info"**
2. Click **"Run anyway"**

**Why?** Code signing certificates cost $200-400/year. For personal use, SmartScreen warning is safe to bypass.

### Application doesn't start
```bash
# Rebuild from scratch
npm run build
npm run electron:build:dir
```

### Blank white window
**Cause**: Vite build is missing or corrupted  
**Fix**:
```bash
npm run build
npm run electron:build
```

### "Cannot connect to Firebase"
1. Check internet connection
2. Configure Firebase (see README.md "Firebase Setup" section)
3. Check Windows Firewall isn't blocking the app

---

## Next Steps

### Customize the Icon
```bash
# 1. Replace build/icon-source.svg with your design
# 2. Generate new icon
npm run generate-icon
# 3. Rebuild
npm run electron:build
```

### Configure Firebase
1. Copy `.env.local.example` to `.env.local` (if exists)
2. Add your Firebase credentials
3. Restart the application

See `README.md` for detailed Firebase setup.

### Share Your App
**Option 1**: Share the portable .exe  
→ Recipients can run it directly (no install needed)

**Option 2**: Share the installer .exe  
→ Recipients get a proper Windows application with shortcuts

**Important**: Both versions require internet for Firebase connectivity.

---

## Files You Can Delete After Building

After `npm run electron:build` succeeds, you can delete these to save space:
- `node_modules/` (can reinstall with `npm install`)
- `dist/` (temporary build output)
- `release/win-unpacked/` (if you only need the .exe files)
- `release/builder-*.yaml` (debug files)

**Keep**:
- `release/*.exe` files (your final applications)

---

## FAQs

**Q: Can I rename the .exe file?**  
A: Yes, rename it to anything you want.

**Q: Can I run this on Windows 7?**  
A: No, Windows 10/11 only (Electron 40 requirement).

**Q: Does it work offline?**  
A: Partially - data loaded before going offline will display (read-only).

**Q: Can I build for Mac/Linux?**  
A: Yes! Electron supports all platforms. See electron-builder docs.

**Q: Why is the file so large?**  
A: Includes full Chromium browser (~120 MB). Normal for Electron apps.

**Q: Can I distribute this?**  
A: Yes, but consider getting a code signing certificate for professional distribution.

---

## Summary

```bash
# Build it
npm run electron:build

# Run it
# → Open release/Job Application Tracker-1.0.0-portable.exe

# Share it
# → Send the portable .exe file to anyone
```

That's it! You now have a desktop application. 🎉

For detailed information, see:
- `README.md` - Complete project documentation
- `DESKTOP_BUILD_GUIDE.md` - In-depth technical guide


