

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  colorClass = "bg-blue-50 text-blue-600",
}) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1 truncate">
            {value}
          </h3>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1.5 truncate">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className={`p-3 rounded-lg shrink-0 ${colorClass}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

export default StatCard;