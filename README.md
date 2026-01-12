# Job Application Tracker 💼

A modern, full-featured job application tracking system built with React, Firebase, and Tailwind CSS.

## Features

- 📊 **Dashboard** - View all your applications at a glance with statistics
- ✏️ **CRUD Operations** - Create, read, update, and delete job applications
- 🔍 **Search & Filter** - Filter applications by status, priority, or search terms
- 🌓 **Dark Mode** - Built-in dark mode support
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices
- 🎨 **Beautiful UI** - Modern, clean interface with smooth animations

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase Firestore
- **Icons**: Lucide React
- **Routing**: React Router v6

## Getting Started

### Prerequisites

- Node.js 16+ installed
- Firebase account and project

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd jobapps
```

2. Install dependencies:
```bash
npm install
```

3. Create a Firebase project:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Create a Firestore database

4. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Fill in your Firebase configuration values

5. Start the development server:
```bash
npm run dev
```

## Project Structure

```
src/
├── components/       # Reusable UI components
├── contexts/        # React Context providers (Applications, Theme)
├── hooks/           # Custom React hooks
├── pages/           # Page components (Dashboard, ApplicationForm)
├── utils/           # Utility functions and constants
├── firebase.js      # Firebase configuration
├── App.jsx          # Main app component with routing
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## Usage

### Creating an Application

1. Click "Add Application" button on the dashboard
2. Fill in the required fields (Company, Position)
3. Add optional details (contact info, deadlines, notes)
4. Click "Add Application" to save

### Editing an Application

1. Click the "Edit" button on any application card
2. Modify the fields
3. Click "Update Application" to save changes

### Filtering Applications

- Use the search bar to find applications by company or position
- Filter by status (Not Started, Applied, Interviewing, etc.)
- Filter by priority (Low, Medium, High)

## Firestore Security Rules

For personal use, you can use these simple security rules (or configure more restrictive rules):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /applications/{applicationId} {
      allow read, write: if true;  // Open for single-user use
    }
  }
}
```

**Note:** For production use with multiple users, implement proper authentication and security rules.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

