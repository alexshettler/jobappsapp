# Desktop Application Build Guide

## Overview
This guide documents the complete process for building and running the Job Application Tracker as a Windows desktop application using Electron.

---

## Architecture

### Technology Stack
- **Frontend**: React 18 + React Router (HashRouter for desktop compatibility)
- **Build Tool**: Vite 5
- **Desktop Runtime**: Electron 40
- **Packaging**: electron-builder 26
- **Data Layer**: Firebase Firestore (cloud-hosted, requires internet)
- **Styling**: Tailwind CSS

### Why Electron?
Electron was selected because:
1. ✅ **Browser-Native**: The app is already a React SPA - Electron provides Chromium
2. ✅ **Firebase Compatible**: Firebase SDK works seamlessly in Electron renderer
3. ✅ **Zero Refactoring**: Uses existing Vite build output without code changes
4. ✅ **Mature Tooling**: electron-builder provides robust Windows packaging
5. ✅ **Network Access**: Supports Firebase cloud connectivity

---

## Project Structure

```
jobapps/
├── electron/
│   ├── main.cjs          # Electron main process (Node.js runtime)
│   └── preload.cjs       # Preload script (security bridge)
├── build/
│   ├── icon.ico          # Windows icon (multi-size)
│   ├── icon.png          # Source icon (512x512)
│   └── icon-source.svg   # Editable SVG source
├── scripts/
│   └── generate-icon.js  # Icon generation utility
├── src/                  # React application source
├── dist/                 # Vite build output (production)
├── release/              # Final .exe and installers
└── package.json          # NPM scripts and electron-builder config
```

---

## Development Workflow

### Initial Setup
```bash
# Install all dependencies
npm install
```

### Development Mode
```bash
# Run in development (auto-reload enabled)
npm run electron:dev
```

This command:
1. Starts Vite dev server on `http://localhost:3000`
2. Waits for server to be ready
3. Launches Electron window pointing to dev server
4. Enables React Fast Refresh
5. Opens DevTools automatically

**Benefits**:
- Hot Module Replacement (HMR)
- React DevTools support
- Console logging visible
- Fast iteration cycle

---

## Production Build

### Build Options

#### Option 1: Full Installer (Recommended for Distribution)
```bash
npm run electron:build
```

**Outputs** (in `release/` directory):
- `Job Application Tracker-1.0.0-x64.exe` - NSIS installer
- `Job Application Tracker-1.0.0-portable.exe` - Portable .exe (no installation)

**NSIS Installer Features**:
- Custom installation directory
- Desktop shortcut creation
- Start menu integration
- Automatic uninstaller
- Per-user installation (no admin required)

#### Option 2: Unpacked Directory (For Testing)
```bash
npm run electron:build:dir
```

**Outputs**:
- `release/win-unpacked/` - Unpacked application directory
- Run `Job Application Tracker.exe` directly from this folder
- Faster for testing builds

---

## Windows-Specific Configuration

### Application Metadata
Located in `package.json` → `build` section:

```json
{
  "appId": "com.jobapps.tracker",
  "productName": "Job Application Tracker",
  "win": {
    "target": ["nsis", "portable"],
    "icon": "build/icon.ico",
    "requestedExecutionLevel": "asInvoker"
  }
}
```

**Key Settings**:
- `requestedExecutionLevel: "asInvoker"` - Runs without admin privileges
- Multiple targets - Creates both installer and portable versions
- Icon with multiple resolutions (16x16 to 256x256)

### Installer Customization
```json
"nsis": {
  "oneClick": false,
  "allowToChangeInstallationDirectory": true,
  "createDesktopShortcut": true,
  "createStartMenuShortcut": true
}
```

---

## Icon Management

### Using Default Icon
The project includes a generated icon with a briefcase + checkmark design.

### Custom Icon Setup

#### Method 1: Replace SVG and Regenerate
```bash
# 1. Replace build/icon-source.svg with your design
# 2. Run icon generator
npm run generate-icon
```

#### Method 2: Direct ICO Replacement
```bash
# 1. Create 512x512 PNG
# 2. Convert to ICO with multiple sizes using:
#    - https://convertio.co/png-ico/
#    - https://cloudconvert.com/png-to-ico
# 3. Replace build/icon.ico
```

**Icon Requirements**:
- Format: .ico with embedded sizes
- Sizes: 16, 24, 32, 48, 64, 128, 256 pixels
- Color: 32-bit with alpha channel

---

## Critical Code Changes for Desktop

### 1. Router Change (src/App.jsx)
```javascript
// BEFORE (Web):
import { BrowserRouter as Router } from 'react-router-dom'

// AFTER (Desktop):
import { HashRouter as Router } from 'react-router-dom'
```

**Why?** BrowserRouter requires a server to handle routing. Desktop apps use `file://` protocol, which doesn't support HTML5 history API. HashRouter uses `#` fragments that work with `file://`.

### 2. Vite Base Path (vite.config.js)
```javascript
export default defineConfig({
  base: './',  // Relative paths for file:// protocol
  // ...
})
```

**Why?** Absolute paths (`/assets/...`) don't work with `file://` protocol. Relative paths (`./assets/...`) work everywhere.

### 3. Electron Main Process (electron/main.cjs)
Key features:
- Window creation with secure defaults
- Security: `contextIsolation: true`, `nodeIntegration: false`
- External links open in default browser (not in-app)
- Development vs production URL loading
- Firebase domain whitelisting

---

## Windows-Specific Pitfalls & Solutions

### Issue 1: PowerShell Command Syntax
❌ **Wrong**: `cd dir && npm install` (bash syntax)  
✅ **Correct**: `cd dir; npm install` or separate commands

### Issue 2: CommonJS in ESM Project
**Problem**: `package.json` has `"type": "module"` but Electron main process uses `require()`

**Solution**: Renamed files to `.cjs` extension:
- `electron/main.cjs`
- `electron/preload.cjs`

### Issue 3: Routing in Production
**Problem**: BrowserRouter returns blank page in production  
**Solution**: Switched to HashRouter (URLs now use `#/route`)

### Issue 4: Asset Loading
**Problem**: Assets 404 in production  
**Solution**: `base: './'` in vite.config.js uses relative paths

### Issue 5: Firewall Warnings
**Problem**: Windows Firewall may prompt on first launch  
**Solution**: This is normal - Firebase requires internet access. User should allow.

---

## Testing the Desktop Application

### Pre-Build Checklist
- [ ] `npm run dev` works (web version)
- [ ] `npm run electron:dev` launches desktop window
- [ ] All routes navigate correctly in desktop mode
- [ ] Firebase connection successful (check console)
- [ ] Dark/light theme toggles work
- [ ] Application data persists

### Post-Build Testing
```bash
# Build unpacked version for testing
npm run electron:build:dir

# Navigate to output
cd release/win-unpacked

# Run the .exe
start "Job Application Tracker.exe"
```

**Test Cases**:
1. ✅ Double-click launches app
2. ✅ App window appears with correct title
3. ✅ Icon visible in taskbar and title bar
4. ✅ All navigation links work
5. ✅ Firebase data loads
6. ✅ Can add/edit/delete applications
7. ✅ Close and reopen - data persists
8. ✅ External links open in browser

---

## Distribution

### Portable Version
**File**: `release/Job Application Tracker-1.0.0-portable.exe`

**Characteristics**:
- ✅ Single .exe file
- ✅ No installation required
- ✅ Can run from USB drive
- ✅ No admin privileges needed
- ❌ No Start Menu entry
- ❌ No automatic updates

**Use Case**: Quick testing, USB distribution

### Installer Version
**File**: `release/Job Application Tracker-1.0.0-x64.exe`

**Characteristics**:
- ✅ Professional installer UI
- ✅ Desktop shortcut
- ✅ Start Menu entry
- ✅ Uninstaller included
- ✅ Custom install location
- ❌ Requires installation step

**Use Case**: Permanent installation, professional distribution

---

## File Modifications Summary

### Files Added
```
electron/main.cjs               # Electron main process
electron/preload.cjs            # Security preload script
scripts/generate-icon.js        # Icon generation utility
build/icon-source.svg           # SVG icon source
build/icon.ico                  # Windows icon
build/icon.png                  # PNG icon
build/ICON_INSTRUCTIONS.md      # Icon replacement guide
DESKTOP_BUILD_GUIDE.md          # This file
```

### Files Modified
```
package.json                    # Added scripts, electron-builder config, dependencies
vite.config.js                  # Added base: './', build optimizations
src/App.jsx                     # Changed BrowserRouter → HashRouter
.gitignore                      # Added release/ directory
```

### Dependencies Added
```json
{
  "devDependencies": {
    "electron": "^40.0.0",
    "electron-builder": "^26.4.0",
    "concurrently": "^9.2.1",
    "wait-on": "^9.0.3",
    "cross-env": "^10.1.0",
    "sharp": "^0.33.x",
    "png-to-ico": "^2.1.x"
  }
}
```

---

## Build Commands Reference

| Command | Purpose | Output |
|---------|---------|--------|
| `npm run dev` | Web development server | Browser at localhost:3000 |
| `npm run build` | Build web version only | `dist/` folder |
| `npm run electron:dev` | Desktop development | Electron window |
| `npm run electron:build` | Production desktop build | Installer + portable .exe |
| `npm run electron:build:dir` | Unpacked desktop build | `release/win-unpacked/` |
| `npm run generate-icon` | Regenerate icon files | `build/icon.ico` + `build/icon.png` |

---

## Troubleshooting

### Build Fails: "Cannot find module electron"
```bash
# Clean install dependencies
rmdir /s /q node_modules
del package-lock.json
npm install
```

### Blank Window on Launch
**Cause**: Vite build output not found  
**Solution**:
```bash
npm run build
npm run electron:build:dir
```

### Firebase Not Connecting
**Cause**: Missing or invalid Firebase config  
**Check**: 
1. Environment variables in `.env.local`
2. Internet connection active
3. Windows Firewall allows connection

### Icon Not Updating
**Solution**:
```bash
# Regenerate icon
npm run generate-icon

# Rebuild application
npm run electron:build
```

### App Crashes on Startup
**Debug**:
1. Run `npm run electron:dev` to see console errors
2. Check DevTools console (auto-opens in dev mode)
3. Verify `dist/` folder exists and contains files

---

## Next Steps

### For Development
1. Continue using `npm run dev` for web development
2. Test desktop changes with `npm run electron:dev`
3. Firebase config in `.env.local` (see `src/firebase.js`)

### For Distribution
1. Update version in `package.json`
2. Run `npm run electron:build`
3. Test installer: `release/Job Application Tracker-1.0.0-x64.exe`
4. Distribute installer or portable .exe

### Enhancements to Consider
- Auto-updater integration (electron-updater)
- Code signing certificate (removes Windows SmartScreen warning)
- macOS and Linux builds (electron-builder supports cross-platform)
- Offline mode with local storage fallback
- System tray integration
- Native notifications

---

## Support

### Official Documentation
- **Electron**: https://www.electronjs.org/docs
- **electron-builder**: https://www.electron.build
- **Vite**: https://vitejs.dev

### Common Issues
- Windows SmartScreen warning: Normal for unsigned apps - users can click "More info" → "Run anyway"
- Antivirus false positives: Common with Electron apps - request whitelisting or code sign
- Large file size (~150MB): Includes Chromium engine - expected for Electron apps

---

## Security Notes

### Implemented Security Measures
✅ Context isolation enabled  
✅ Node integration disabled  
✅ Preload script for controlled API exposure  
✅ Navigation restricted to allowed domains  
✅ External links open in default browser  
✅ Web security enabled  

### Security Considerations
⚠️ Firebase credentials visible in renderer process (normal for client-side apps)  
⚠️ Unsigned executable (Windows SmartScreen may warn)  
⚠️ Requires internet for Firebase - no offline mode yet  

---

**Last Updated**: January 2026  
**Electron Version**: 40.0.0  
**Target OS**: Windows 10/11 (x64)


