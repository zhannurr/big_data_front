import { useState, useEffect, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { getTopObjects, getPriorityDistribution, getAspectFrequency } from './api';

type TopObj = { object: string; complaints: number };

function PrettyNumber(n: number) {
  return n.toLocaleString(undefined);
}

function Card({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="card">
      <div className="card__head">
        <div className="card__title">{title}</div>
        <div className="card__right">{right}</div>
      </div>
      <div className="card__body">{children}</div>
    </div>
  );
}

function Skeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="skeleton">
      {Array.from({ length: rows }).map((_, i) => (
        <div className="skeleton__line" style={{ width: `${60 + (i % 5) * 7}%` }} key={i} />
      ))}
    </div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0];
  return (
    <div className="tooltip">
      {label && <div className="tooltip__label">{label}</div>}
      <div className="tooltip__row">
        <span className="dot" style={{ background: p.color || p.fill }} />
        <span>{p.name || p.dataKey}: </span>
        <b>{PrettyNumber(p.value)}</b>
      </div>
    </div>
  );
}

function App() {
  const [topObjects, setTopObjects] = useState<TopObj[]>([]);
  const [priorityDistribution, setPriorityDistribution] = useState<Record<string, number>>({});
  const [aspectFrequency, setAspectFrequency] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [topData, priorityData, aspectData] = await Promise.all([
        getTopObjects(10),
        getPriorityDistribution(),
        getAspectFrequency(),
      ]);
      setTopObjects(topData);
      setPriorityDistribution(priorityData);
      setAspectFrequency(aspectData);
      setLastUpdate(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 120000);
    return () => clearInterval(id);
  }, []);

  const priorityData = useMemo(
    () =>
      Object.entries(priorityDistribution).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      })),
    [priorityDistribution]
  );

  const aspectData = useMemo(
    () =>
      Object.entries(aspectFrequency)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => (b.value as number) - (a.value as number)),
    [aspectFrequency]
  );

  const COLORS = ['#D1FE17', '#4eaec4', '#FF00E1', '#ed410d', '#29FF6A'];
  const ACCENT = '#D1FE17';

  if (loading) {
    return (
      <div className="page">
        <Header />
        <Card title="Топ объектов">
          <Skeleton rows={10} />
        </Card>
        <Card title="Распределение по приоритетам">
          <div className="skeleton__pie" />
          <div className="skeleton__legend">
            <div />
            <div />
            <div />
            <div />
          </div>
        </Card>
        <Card title="Частота аспектов">
          <Skeleton rows={8} />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <Header />
        <div className="error">
          <div className="error__title">Не удалось загрузить данные</div>
          <div className="error__msg">{error}</div>
          <button className="btn btn--primary" onClick={fetchData}>Попробовать снова</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <Header />
      <div className="page__meta">
        <div className="chip chip--soft">
          {lastUpdate ? `Обновлено: ${lastUpdate.toLocaleTimeString()}` : '—'}
        </div>
        <button className="btn btn--ghost" onClick={fetchData}>Обновить</button>
      </div>

      <Card title="Топ маршрутов/водителей по количеству жалоб" right={<SmallHint text="Кликайте столбцы" />}>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={420}>
            <BarChart data={topObjects} layout="vertical" className="fade-in">
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
              <XAxis type="number" tickFormatter={PrettyNumber} stroke="#999" />
              <YAxis dataKey="object" type="category" width={220} stroke="#999" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar
                dataKey="complaints"
                name="Количество жалоб"
                fill="url(#gradCustom)"
                radius={[6, 6, 6, 6]}
                isAnimationActive
                animationDuration={900}
                animationBegin={100}
              />
              <defs>
                <linearGradient id="gradCustom" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#D1FE17" />
                  <stop offset="100%" stopColor="#4eaec4" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="Распределение по приоритетам" right={<SmallHint text="% от всех жалоб" />}>
        <div className="grid grid--two">
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={360}>
              <PieChart className="pop-in">
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={130}
                  innerRadius={64}
                  dataKey="value"
                  isAnimationActive
                  animationDuration={800}
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <ul className="stats">
            {priorityData.map((p, i) => (
              <li className="stats__item" key={p.name}>
                <span className="dot" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="stats__name">{p.name}</span>
                <span className="stats__val">{PrettyNumber(p.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card title="Частота аспектов (топ проблем)">
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={420}>
            <BarChart data={aspectData} className="fade-in">
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" angle={-16} textAnchor="end" height={80} stroke="#999" />
              <YAxis tickFormatter={PrettyNumber} stroke="#999" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar
                dataKey="value"
                name="Количество жалоб"
                fill={ACCENT}
                radius={[6, 6, 0, 0]}
                isAnimationActive
                animationDuration={900}
                animationBegin={150}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

function SmallHint({ text }: { text: string }) {
  return <span className="hint">{text}</span>;
}

function Header() {
  return (
    <header className="header" style={{ color: '#D1FE17' }}>
      <h1 className="brand" style={{ color: '#D1FE17' }}>
        <span className="brand__mini" style={{ color: '#D1FE17' }}>AI</span> Complaint Analytics
      </h1>
    </header>
  );
}

export default App;
