import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import Card, { CardHeader } from './Card';

const STATUS_COLORS = {
  todo: '#3b82f6',
  'in-progress': '#f59e0b',
  done: '#22c55e',
};

const PRIORITY_COLORS = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#ef4444',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-slate-100 rounded-lg px-3 py-2 shadow-card">
        <p className="text-xs text-slate-500 mb-1">{label}</p>
        {payload.map((entry) => (
          <p key={entry.name} className="text-sm font-semibold" style={{ color: entry.color }}>
            {entry.value} tasks
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const TaskStatusChart = ({ data }) => {
  const chartData = [
    { name: 'To Do', count: data?.todo || 0, color: STATUS_COLORS.todo },
    { name: 'In Progress', count: data?.['in-progress'] || 0, color: STATUS_COLORS['in-progress'] },
    { name: 'Done', count: data?.done || 0, color: STATUS_COLORS.done },
  ];

  return (
    <Card>
      <CardHeader title="Tasks by Status" subtitle="Distribution across all projects" />
      <div className="px-6 pb-6">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export const TaskPriorityChart = ({ data }) => {
  const chartData = [
    { name: 'High', value: data?.high || 0, color: PRIORITY_COLORS.high },
    { name: 'Medium', value: data?.medium || 0, color: PRIORITY_COLORS.medium },
    { name: 'Low', value: data?.low || 0, color: PRIORITY_COLORS.low },
  ].filter((d) => d.value > 0);

  if (chartData.length === 0) {
    chartData.push({ name: 'No Data', value: 1, color: '#e2e8f0' });
  }

  return (
    <Card>
      <CardHeader title="Tasks by Priority" subtitle="Priority distribution" />
      <div className="px-6 pb-6">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Legend
              formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
            />
            <Tooltip
              formatter={(value) => [`${value} tasks`]}
              contentStyle={{
                border: '1px solid #f1f5f9',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
