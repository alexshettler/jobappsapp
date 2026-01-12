import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApplications } from '../hooks/useApplications'
import { APPLICATION_STATUSES } from '../utils/constants'
import { Plus, Search, Filter, BarChart3 } from 'lucide-react'
import ApplicationCard from '../components/ApplicationCard'
import StatsCard from '../components/StatsCard'
import EmptyState from '../components/EmptyState'

function Dashboard() {
  const navigate = useNavigate()
  const { applications, loading, deleteApplication } = useApplications()
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  // Calculate statistics
  const stats = useMemo(() => {
    return {
      total: applications.length,
      applied: applications.filter(app => app.status === 'applied').length,
      interviewing: applications.filter(app => app.status === 'interviewing').length,
      offers: applications.filter(app => app.status === 'offer').length,
    }
  }, [applications])

  // Filter applications
  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      const matchesSearch = 
        app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.position.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesStatus = filterStatus === 'all' || app.status === filterStatus

      return matchesSearch && matchesStatus
    })
  }, [applications, searchQuery, filterStatus])

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this application?')) {
      try {
        await deleteApplication(id)
      } catch (error) {
        console.error('Error deleting application:', error)
        alert('Failed to delete application')
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Job Applications</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">Track and manage your job search</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/insights')}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <BarChart3 size={20} />
            Insights
          </button>
          <button
            onClick={() => navigate('/application/new')}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            Add Application
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {applications.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Applications"
            value={stats.total}
            icon="📊"
            color="blue"
          />
          <StatsCard
            title="Applied"
            value={stats.applied}
            icon="📤"
            color="green"
          />
          <StatsCard
            title="Interviewing"
            value={stats.interviewing}
            icon="💼"
            color="purple"
          />
          <StatsCard
            title="Offers"
            value={stats.offers}
            icon="🎉"
            color="yellow"
          />
        </div>
      )}

      {/* Filters */}
      {applications.length > 0 && (
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search by company or position..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-10"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="input-field pl-10"
              >
                <option value="all">All Statuses</option>
                {APPLICATION_STATUSES.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Applications List */}
      {filteredApplications.length === 0 ? (
        applications.length === 0 ? (
          <EmptyState
            icon="📋"
            title="No Applications Yet"
            description="Start tracking your job applications by adding your first one!"
            action={{
              label: "Add Your First Application",
              onClick: () => navigate('/application/new')
            }}
          />
        ) : (
          <EmptyState
            icon="🔍"
            title="No Results Found"
            description="Try adjusting your search or filter criteria"
          />
        )
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredApplications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              onEdit={() => navigate(`/application/${application.id}`)}
              onDelete={() => handleDelete(application.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard


