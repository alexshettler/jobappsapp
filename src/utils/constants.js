export const APPLICATION_STATUSES = [
  { value: 'not-started', label: '🔴 Not Started', color: 'gray' },
  { value: 'in-progress', label: '🟡 In Progress', color: 'yellow' },
  { value: 'applied', label: '🟢 Applied', color: 'green' },
  { value: 'interviewing', label: '🔵 Interviewing', color: 'blue' },
  { value: 'offer', label: '🟣 Offer Received', color: 'purple' },
  { value: 'accepted', label: '✅ Accepted', color: 'green' },
  { value: 'rejected', label: '❌ Rejected', color: 'red' },
  { value: 'withdrawn', label: '⚫ Withdrawn', color: 'gray' },
]

export const STATUS_COLORS = {
  'not-started': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  'in-progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  'applied': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  'interviewing': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  'offer': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  'accepted': 'bg-green-200 text-green-900 dark:bg-green-800 dark:text-green-200',
  'rejected': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  'withdrawn': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400',
}


