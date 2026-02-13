const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#1F2937', // Dark gray to match app theme
    icon: path.join(__dirname, '../build/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      // Allow loading Firebase and other external resources
      allowRunningInsecureContent: false,
    },
    show: false, // Don't show until ready
    autoHideMenuBar: true, // Hide menu bar by default (press Alt to show)
  });

  // Show window when ready to avoid visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Load the app
  if (isDev) {
    // Development: load from Vite dev server
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools(); // Auto-open DevTools in dev mode
  } else {
    // Production: load from built files
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Open external links in browser (security best practice)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Create window when Electron is ready
app.whenReady().then(() => {
  createWindow();

  // macOS-specific: re-create window when dock icon is clicked
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed (except on macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Security: Prevent navigation to external sites in the main window
app.on('web-contents-created', (event, contents) => {
  contents.on('will-navigate', (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);
    
    // Allow dev server and file protocol
    if (isDev && parsedUrl.origin === 'http://localhost:3000') {
      return;
    }
    
    if (parsedUrl.protocol === 'file:') {
      return;
    }

    // Allow Firebase and necessary APIs
    const allowedDomains = [
      'firestore.googleapis.com',
      'firebase.googleapis.com',
      'identitytoolkit.googleapis.com',
    ];

    if (allowedDomains.some(domain => parsedUrl.hostname.includes(domain))) {
      return;
    }

    // Prevent all other navigation
    event.preventDefault();
  });
});


