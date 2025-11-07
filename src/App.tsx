import { useState, useEffect } from 'react';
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

function App() {
  const [topObjects, setTopObjects] = useState<Array<{ object: string; complaints: number }>>([]);
  const [priorityDistribution, setPriorityDistribution] = useState<Record<string, number>>({});
  const [aspectFrequency, setAspectFrequency] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Преобразуем данные для графиков
  const priorityData = Object.entries(priorityDistribution).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));

  const aspectData = Object.entries(aspectFrequency)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => (b.value as number) - (a.value as number));

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e'];

  if (loading) {
    return <div className="loading">Загрузка данных...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <strong>Ошибка:</strong> {error}
        <br />
        <button onClick={fetchData}>Попробовать снова</button>
      </div>
    );
  }

  return (
    <div>
      <h1>Панель анализа жалоб</h1>

      {/* Топ объектов */}
      <div className="chart-container">
        <div className="chart-title">Топ маршрутов/водителей с наибольшим количеством жалоб</div>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={topObjects} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="object" type="category" width={200} />
            <Tooltip />
            <Legend />
            <Bar dataKey="complaints" fill="#ef4444" name="Количество жалоб" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Распределение по приоритетам */}
      <div className="chart-container">
        <div className="chart-title">Распределение по приоритетам</div>
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={priorityData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={120}
              fill="#8884d8"
              dataKey="value"
            >
              {priorityData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ marginTop: '20px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {Object.entries(priorityDistribution).map(([key, value], index) => (
            <div key={key} style={{ padding: '10px', background: '#f5f5f5', borderRadius: '4px' }}>
              <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong> {value}
            </div>
          ))}
        </div>
      </div>

      {/* Частота аспектов */}
      <div className="chart-container">
        <div className="chart-title">Частота аспектов</div>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={aspectData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-20} textAnchor="end" height={100} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#8b5cf6" name="Количество жалоб" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default App;

