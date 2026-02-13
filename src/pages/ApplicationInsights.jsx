import { useApplications } from '../hooks/useApplications'
import { APPLICATION_STATUSES } from '../utils/constants'
import { ArrowLeft, TrendingUp, Users, CheckCircle, XCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function ApplicationInsights() {
  const navigate = useNavigate()
  const { applications } = useApplications()

  // Calculate statistics
  const stats = {
    total: applications.length,
    notStarted: applications.filter(app => app.status === 'not-started').length,
    applied: applications.filter(app => app.status === 'applied').length,
    interviewing: applications.filter(app => app.status === 'interviewing').length,
    offered: applications.filter(app => app.status === 'offered').length,
    rejected: applications.filter(app => app.status === 'rejected').length,
    accepted: applications.filter(app => app.status === 'accepted').length,
  }

  // Calculate conversion metrics
  const activeApplications = stats.applied + stats.interviewing + stats.offered + stats.accepted
  const interviewRate = activeApplications > 0 ? (stats.interviewing + stats.offered + stats.accepted) / activeApplications * 100 : 0
  const offerRate = activeApplications > 0 ? (stats.offered + stats.accepted) / activeApplications * 100 : 0

  // Group applications by month for timeline
  const applicationsByMonth = applications.reduce((acc, app) => {
    if (app.createdAt) {
      const date = new Date(app.createdAt.seconds * 1000)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      acc[monthKey] = (acc[monthKey] || 0) + 1
    }
    return acc
  }, {})

  const monthlyData = Object.entries(applicationsByMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6) // Last 6 months

  const maxMonthlyApps = Math.max(...monthlyData.map(([, count]) => count), 1)

  // Status breakdown data
  const statusBreakdown = APPLICATION_STATUSES.map(status => ({
    label: status.label,
    value: status.value,
    count: applications.filter(app => app.status === status.value).length,
  })).filter(item => item.count > 0)

  const maxStatusCount = Math.max(...statusBreakdown.map(s => s.count), 1)

  // Status colors
  const statusColors = {
    'not-started': 'bg-gray-400',
    'applied': 'bg-blue-500',
    'interviewing': 'bg-violet-500',
    'offered': 'bg-emerald-500',
    'rejected': 'bg-red-500',
    'accepted': 'bg-green-600',
  }

  return (
    <div className="max-w-7xl mx-auto px-4">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        Back to Dashboard
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-white mb-2">
          Application Insights
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Track your job search progress and trends
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Total Applications
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.total}
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Active Applications
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {activeApplications}
              </p>
            </div>
            <div className="h-12 w-12 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center">
              <Users className="text-violet-600 dark:text-violet-400" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Interviews
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.interviewing}
              </p>
            </div>
            <div className="h-12 w-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
              <CheckCircle className="text-amber-600 dark:text-amber-400" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Offers
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.offered + stats.accepted}
              </p>
            </div>
            <div className="h-12 w-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
              <CheckCircle className="text-emerald-600 dark:text-emerald-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversion Funnel */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Application Funnel
          </h2>
          <div className="space-y-6">
            {/* Applied */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Applied
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {activeApplications}
                </span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            {/* Interviewing */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Interviewing
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {stats.interviewing + stats.offered + stats.accepted}
                  <span className="text-gray-500 dark:text-gray-400 ml-1">
                    ({interviewRate.toFixed(0)}%)
                  </span>
                </span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full transition-all"
                  style={{ width: `${Math.max(interviewRate, 5)}%` }}
                />
              </div>
            </div>

            {/* Offers */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Offers
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {stats.offered + stats.accepted}
                  <span className="text-gray-500 dark:text-gray-400 ml-1">
                    ({offerRate.toFixed(0)}%)
                  </span>
                </span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${Math.max(offerRate, 5)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Success Rate</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {activeApplications > 0 ? offerRate.toFixed(1) : 0}%
              </span>
            </div>
          </div>
        </div>

        {/* Applications by Status */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Applications by Status
          </h2>
          <div className="space-y-4">
            {statusBreakdown.map((item) => (
              <div key={item.value}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {item.label}
                  </span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">
                    {item.count}
                  </span>
                </div>
                <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${statusColors[item.value]} rounded-full transition-all`}
                    style={{ width: `${(item.count / maxStatusCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {statusBreakdown.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No applications yet
            </div>
          )}
        </div>

        {/* Applications Over Time */}
        {monthlyData.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Applications Over Time
            </h2>
            <div className="flex items-end justify-between h-64 gap-4">
              {monthlyData.map(([month, count]) => {
                const date = new Date(month + '-01')
                const monthLabel = date.toLocaleDateString('en-US', { month: 'short' })
                const height = (count / maxMonthlyApps) * 100

                return (
                  <div key={month} className="flex-1 flex flex-col items-center">
                    <div className="w-full flex items-end justify-center h-52">
                      <div
                        className="w-full max-w-20 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg hover:from-blue-600 hover:to-blue-500 transition-all cursor-default group relative"
                        style={{ height: `${Math.max(height, 8)}%` }}
                      >
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 dark:bg-gray-700 text-white text-xs py-1 px-2 rounded whitespace-nowrap">
                          {count} {count === 1 ? 'application' : 'applications'}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 text-xs font-medium text-gray-600 dark:text-gray-400">
                      {monthLabel}
                    </div>
                    <div className="text-xs font-semibold text-gray-900 dark:text-white">
                      {count}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Quick Stats
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {stats.applied}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Applied
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">
                {stats.interviewing}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Interviewing
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {stats.offered}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Offered
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {stats.rejected}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Rejected
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApplicationInsights







