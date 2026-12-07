function formatNumber(value, digits = 0) {
  return Number(value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export default function StatsBar({ stats }) {
  const items = [
    { label: "Hikes logged", value: formatNumber(stats.hikes) },
    { label: "Kilometres hiked", value: formatNumber(stats.distance_km, 1) },
    { label: "Metres climbed", value: formatNumber(stats.elevation_m) },
    { label: "Hikers", value: formatNumber(stats.hikers) },
  ];

  return (
    <dl className="stats">
      {items.map((item) => (
        <div className="stat" key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
