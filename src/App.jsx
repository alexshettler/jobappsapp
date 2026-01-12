import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ApplicationsProvider } from './contexts/ApplicationsContext'
import { ThemeProvider } from './contexts/ThemeContext'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import ApplicationForm from './pages/ApplicationForm'
import ApplicationInsights from './pages/ApplicationInsights'

function App() {
  return (
    <ThemeProvider>
      <Router>
        <ApplicationsProvider>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Navbar />
            
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/insights" element={<ApplicationInsights />} />
                <Route path="/application/new" element={<ApplicationForm />} />
                <Route path="/application/:id" element={<ApplicationForm />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </ApplicationsProvider>
      </Router>
    </ThemeProvider>
  )
}

export default App

