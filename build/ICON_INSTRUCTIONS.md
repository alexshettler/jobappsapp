# Application Icon Setup

## Quick Start (Using Provided Script)

A temporary icon has been generated for you. To use a custom icon:

### Option 1: Replace the Generated Icon (Recommended)
1. Create or obtain a 512x512 PNG image of your application icon
2. Use an online converter like:
   - https://convertio.co/png-ico/
   - https://cloudconvert.com/png-to-ico
3. Convert your PNG to ICO format with multiple sizes (256x256, 128x128, 64x64, 32x32, 16x16)
4. Replace `build/icon.ico` with your custom icon
5. Replace `build/icon.png` with your 512x512 PNG

### Option 2: Use Electron-Builder's Auto-Conversion
1. Place a 512x512 PNG file named `icon.png` in the `build/` directory
2. electron-builder will automatically convert it to .ico for Windows

## Current Icon
The current icon is a placeholder generated programmatically. It shows a briefcase symbol representing job applications.

## Icon Requirements for Windows
- **Format**: .ico file
- **Sizes included**: 256x256, 128x128, 64x64, 48x48, 32x32, 16x16
- **Color depth**: 32-bit with alpha channel
- **File location**: `build/icon.ico`

## Testing Your Icon
After replacing the icon, rebuild the application:
```bash
npm run electron:build
```

The new icon will appear:
- In the Windows taskbar
- In the window title bar
- In the Start menu
- On the desktop shortcut
- In Windows Explorer


