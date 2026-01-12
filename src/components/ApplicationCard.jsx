import { Edit, Trash2, ExternalLink, Calendar, User, Phone, Mail, DollarSign, Eye } from 'lucide-react'
import { STATUS_COLORS, APPLICATION_STATUSES } from '../utils/constants'

function ApplicationCard({ application, onEdit, onDelete }) {
  const statusLabel = APPLICATION_STATUSES.find(s => s.value === application.status)?.label || application.status

  const formatDate = (dateString) => {
    if (!dateString) return null
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200 border-l-4 border-primary-500">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {application.company}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 font-medium">
                {application.position}
              </p>
            </div>
          </div>

          {/* Status and Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className={`badge ${STATUS_COLORS[application.status] || STATUS_COLORS['not-started']}`}>
              {statusLabel}
            </span>
            {application.companyViewed && (
              <span className="badge bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 flex items-center gap-1">
                <Eye size={14} />
                {application.viewedDate ? `Viewed ${formatDate(application.viewedDate)}` : 'Viewed'}
              </span>
            )}
            {application.salary && (
              <span className="badge bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 flex items-center gap-1">
                <DollarSign size={14} />
                {application.salary}
              </span>
            )}
            {application.deadline && (
              <span className="badge bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 flex items-center gap-1">
                <Calendar size={14} />
                Due: {formatDate(application.deadline)}
              </span>
            )}
          </div>

          {/* Additional Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-400">
            {application.contactName && (
              <div className="flex items-center gap-2">
                <User size={14} />
                <span>{application.contactName}</span>
              </div>
            )}
            {application.contactEmail && (
              <div className="flex items-center gap-2">
                <Mail size={14} />
                <span className="truncate">{application.contactEmail}</span>
              </div>
            )}
            {application.contactPhone && (
              <div className="flex items-center gap-2">
                <Phone size={14} />
                <span>{application.contactPhone}</span>
              </div>
            )}
          </div>

          {/* Notes */}
          {application.notes && (
            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                {application.notes}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex md:flex-col gap-2">
          {application.jobLink && (
            <a
              href={application.jobLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex items-center gap-2"
              title="View Job Posting"
            >
              <ExternalLink size={18} />
              <span className="hidden md:inline">View Job</span>
            </a>
          )}
          <button
            onClick={onEdit}
            className="btn-secondary flex items-center gap-2"
            title="Edit Application"
          >
            <Edit size={18} />
            <span className="hidden md:inline">Edit</span>
          </button>
          <button
            onClick={onDelete}
            className="btn-secondary text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 flex items-center gap-2"
            title="Delete Application"
          >
            <Trash2 size={18} />
            <span className="hidden md:inline">Delete</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ApplicationCard


