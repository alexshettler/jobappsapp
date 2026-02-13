# Job Application Tracker - Desktop Application

A desktop application for tracking job applications, built with React, Electron, and Firebase.

## Quick Start

### Development Mode
```bash
# Install dependencies (first time only)
npm install

# Run in development mode (with auto-reload)
npm run electron:dev
```

### Build Desktop Application
```bash
# Build portable .exe and installer
npm run electron:build

# Output: release/Job Application Tracker-1.0.0-x64.exe (installer)
#         release/Job Application Tracker-1.0.0-portable.exe (portable)
```

### Test Build (Faster)
```bash
# Build unpacked version for testing
npm run electron:build:dir

# Run the exe directly
cd release/win-unpacked
start "Job Application Tracker.exe"
```

## How to Use the Desktop App

### Running the Application
1. **Portable Version** (Recommended for first-time testing):
   - Navigate to `release/` folder after build
   - Double-click `Job Application Tracker-1.0.0-portable.exe`
   - No installation required!

2. **Installer Version** (For permanent installation):
   - Double-click `Job Application Tracker-1.0.0-x64.exe`
   - Choose installation directory
   - Creates Start Menu and Desktop shortcuts

### Features
- ✅ Runs as native Windows desktop application
- ✅ Track job applications with status, company, position, date
- ✅ View application insights and statistics
- ✅ Dark/light theme toggle
- ✅ Data synced to Firebase (requires internet)
- ✅ Works offline after initial data load (read-only)

## Project Structure

```
jobapps/
├── src/                    # React application source
│   ├── components/         # React components
│   ├── contexts/           # Context providers
│   ├── pages/              # Page components
│   └── firebase.js         # Firebase configuration
├── electron/               # Electron configuration
│   ├── main.cjs            # Main process (Node.js)
│   └── preload.cjs         # Preload script (security)
├── build/                  # Build resources
│   ├── icon.ico            # Windows icon
│   ├── icon.png            # PNG icon
│   └── icon-source.svg     # Editable SVG icon
├── scripts/                # Build utilities
│   └── generate-icon.js    # Icon generator
├── dist/                   # Vite build output
└── release/                # Final executables
```

## Technologies Used

- **Frontend**: React 18 + React Router
- **Build Tool**: Vite 5
- **Desktop**: Electron 40
- **Packaging**: electron-builder 26
- **Database**: Firebase Firestore
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run Vite dev server (web version) |
| `npm run build` | Build web version to `dist/` |
| `npm run electron:dev` | Run desktop app in development mode |
| `npm run electron:build` | Build production Windows executables |
| `npm run electron:build:dir` | Build unpacked version (faster for testing) |
| `npm run generate-icon` | Regenerate app icon from SVG |
| `npm run lint` | Run ESLint |

## Customizing the Icon

### Method 1: Replace SVG and Regenerate
```bash
# 1. Replace build/icon-source.svg with your design
# 2. Run generator
npm run generate-icon
# 3. Rebuild app
npm run electron:build
```

### Method 2: Direct Replacement
1. Create a 512x512 PNG of your icon
2. Convert to .ico format using https://convertio.co/png-ico/
3. Replace `build/icon.ico` with your file
4. Rebuild the application

## Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore Database
3. Create `.env.local` file in project root:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

4. Restart the application

## Build Output

After running `npm run electron:build`, you'll find:

```
release/
├── Job Application Tracker-1.0.0-x64.exe      # NSIS Installer
├── Job Application Tracker-1.0.0-portable.exe # Portable executable
└── win-unpacked/                               # Unpacked application folder
    └── Job Application Tracker.exe             # Direct executable
```

## Windows-Specific Notes

### First Launch Warning
Windows SmartScreen may show a warning for unsigned applications. This is normal.
- Click "More info" → "Run anyway"
- Or obtain a code signing certificate to remove the warning

### Firewall Prompt
Windows Firewall may ask for network permission on first launch.
- This is required for Firebase connectivity
- Click "Allow access"

### Installation Location
Default NSIS installer location:
- `C:\Users\<YourName>\AppData\Local\Programs\jobapps\`

## Troubleshooting

### "Cannot find module electron"
```bash
# Clean install
rmdir /s /q node_modules
del package-lock.json
npm install
```

### Blank Window on Launch
```bash
# Rebuild Vite output
npm run build
npm run electron:build:dir
```

### Firebase Connection Issues
1. Check internet connection
2. Verify `.env.local` configuration
3. Check Windows Firewall settings
4. Review console for errors (Dev mode: `npm run electron:dev`)

### Icon Not Showing
```bash
# Regenerate icon
npm run generate-icon
# Clear cache and rebuild
rmdir /s /q release
npm run electron:build
```

## Development vs Production

### Development (`npm run electron:dev`)
- ✅ Hot Module Replacement (HMR)
- ✅ React Fast Refresh
- ✅ DevTools auto-open
- ✅ Loads from `http://localhost:3000`
- ✅ Source maps enabled

### Production (`npm run electron:build`)
- ✅ Optimized bundle size
- ✅ Minified code
- ✅ Code splitting
- ✅ Loads from `file://` protocol
- ✅ Single executable file

## Security

### Implemented Measures
- ✅ Context isolation enabled
- ✅ Node integration disabled
- ✅ Sandboxed renderer process
- ✅ Controlled API exposure via preload script
- ✅ External links open in default browser
- ✅ Navigation restricted to allowed domains

### Considerations
- ⚠️ Firebase credentials visible in client (normal for web apps)
- ⚠️ Requires internet connection for data sync
- ⚠️ Unsigned executable (Windows SmartScreen warning)

## Distribution

### For Personal Use
Use the **portable version**:
- Single .exe file
- No installation needed
- Run from USB drive
- File: `Job Application Tracker-1.0.0-portable.exe`

### For Professional Distribution
Use the **installer version**:
- Professional installer UI
- Desktop and Start Menu shortcuts
- Uninstaller included
- File: `Job Application Tracker-1.0.0-x64.exe`

Recommended: Obtain a code signing certificate to remove Windows SmartScreen warnings.

## Documentation

See [DESKTOP_BUILD_GUIDE.md](./DESKTOP_BUILD_GUIDE.md) for:
- Detailed architecture explanation
- Step-by-step build process
- Windows-specific pitfalls
- Testing procedures
- Advanced configuration

## License

This project is private and not licensed for distribution.

## Support

For issues or questions:
1. Check `DESKTOP_BUILD_GUIDE.md` for detailed troubleshooting
2. Review Electron documentation: https://www.electronjs.org/docs
3. Review electron-builder docs: https://www.electron.build

---

**Built with ❤️ using React + Electron**
