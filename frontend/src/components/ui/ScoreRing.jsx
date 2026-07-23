export function ScoreRing({ score, label, color = 'primary', size = 'md' }) {
  const sizes = {
    sm: { outer: 80, stroke: 6, textSize: 'text-lg', labelSize: 'text-xs' },
    md: { outer: 110, stroke: 8, textSize: 'text-2xl', labelSize: 'text-xs' },
    lg: { outer: 140, stroke: 10, textSize: 'text-3xl', labelSize: 'text-sm' },
  };
  const { outer, stroke, textSize, labelSize } = sizes[size];
  const radius = (outer - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference - (score / 100) * circumference;

  const colors = {
    primary: { track: '#DBEAFE', fill: '#2563EB', text: 'text-primary-600' },
    emerald: { track: '#D1FAE5', fill: '#059669', text: 'text-emerald-600' },
    violet: { track: '#EDE9FE', fill: '#7C3AED', text: 'text-violet-600' },
    rose: { track: '#FFE4E6', fill: '#E11D48', text: 'text-rose-600' },
    amber: { track: '#FEF3C7', fill: '#D97706', text: 'text-amber-600' },
  };
  const c = colors[color] || colors.primary;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: outer, height: outer }}>
        <svg width={outer} height={outer} className="-rotate-90" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={outer / 2} cy={outer / 2} r={radius} fill="none" stroke={c.track} strokeWidth={stroke} />
          <circle
            cx={outer / 2} cy={outer / 2} r={radius}
            fill="none" stroke={c.fill} strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={progress}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`${textSize} font-bold ${c.text}`}>{score}</span>
        </div>
      </div>
      <span className={`${labelSize} font-medium text-gray-600 text-center`}>{label}</span>
    </div>
  );
}

export function ScoreBar({ score, label, color = 'primary' }) {
  const colors = {
    primary: 'bg-primary-500',
    emerald: 'bg-emerald-500',
    violet: 'bg-violet-500',
    amber: 'bg-amber-500',
  };
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-semibold text-gray-900">{score}/100</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div
          className={`${colors[color] || colors.primary} h-2 rounded-full transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
