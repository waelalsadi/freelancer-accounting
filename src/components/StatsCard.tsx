interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  trend?: string;
}

export default function StatsCard({ title, value, icon, color, bgColor, borderColor, trend }: StatsCardProps) {
  return (
    <div className="card-hover bg-white rounded-2xl shadow-sm p-5 relative overflow-hidden" style={{ borderRight: `4px solid ${borderColor}` }}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold" style={{ color }}>{value}</p>
          {trend && (
            <span className={`text-xs font-medium mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
              trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
            }`}>
              {trend.startsWith('+') ? (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
              )}
              {trend}
            </span>
          )}
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg" style={{ background: bgColor, color }}>
          {icon}
        </div>
      </div>
    </div>
  );
}