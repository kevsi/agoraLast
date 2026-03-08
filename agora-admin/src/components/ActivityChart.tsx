interface ActivityChartProps {
  data: number[];
}

export default function ActivityChart({ data }: ActivityChartProps) {
  const max = Math.max(...data);
  const width = 600;
  const height = 120;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - (v / max) * height;
    return `${x},${y}`;
  });
  const polyline = points.join(' ');
  const area = `0,${height} ${polyline} ${width},height`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-28"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#chartGrad)" />
      <polyline
        points={polyline}
        fill="none"
        stroke="#6366f1"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (v / max) * height;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="3.5"
            fill="#6366f1"
            stroke="#1a1a2e"
            strokeWidth="2"
          />
        );
      })}
    </svg>
  );
}
