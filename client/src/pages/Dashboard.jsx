import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { CheckSquare, FolderKanban, Clock, AlertTriangle } from 'lucide-react';
import Badge from '../components/ui/Badge';

const fetchStats = async () => {
  const res = await api.get('/dashboard/stats');
  return res.data.data;
};

const fetchActivity = async () => {
  const res = await api.get('/dashboard/activity');
  return res.data.data;
};

const Dashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({ queryKey: ['stats'], queryFn: fetchStats });
  const { data: activity, isLoading: activityLoading } = useQuery({ queryKey: ['activity'], queryFn: fetchActivity });

  // Mock data for charts since backend only gives a few aggregates right now
  const taskData = [
    { name: 'Mon', completed: 12, added: 5 },
    { name: 'Tue', completed: 19, added: 8 },
    { name: 'Wed', completed: 15, added: 12 },
    { name: 'Thu', completed: 22, added: 6 },
    { name: 'Fri', completed: 28, added: 4 },
  ];

  const pieData = [
    { name: 'Completed', value: stats?.completedToday || 0, color: '#10B981' },
    { name: 'Active', value: stats?.activeTasks || 0, color: '#4F46E5' },
    { name: 'Overdue', value: stats?.overdueTasks || 0, color: '#F43F5E' },
  ];

  if (statsLoading) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Projects" value={stats?.totalProjects} icon={FolderKanban} color="text-indigo-500" bg="bg-indigo-500/10" />
        <StatCard title="Active Tasks" value={stats?.activeTasks} icon={CheckSquare} color="text-blue-500" bg="bg-blue-500/10" />
        <StatCard title="Completed Today" value={stats?.completedToday} icon={CheckSquare} color="text-emerald-500" bg="bg-emerald-500/10" />
        <StatCard title="Overdue Tasks" value={stats?.overdueTasks} icon={AlertTriangle} color="text-rose-500" bg="bg-rose-500/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Burn-down Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Weekly Progress</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="completed" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="added" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Breakdown Pie Chart */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Task Status</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex flex-col space-y-2">
            {pieData.map(item => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-slate-600 dark:text-slate-400">{item.name}</span>
                </div>
                <span className="font-semibold text-slate-900 dark:text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Recent Activity</h2>
        {activityLoading ? (
          <div>Loading...</div>
        ) : (
          <div className="space-y-4">
            {activity?.map(log => (
              <div key={log._id} className="flex items-start space-x-3">
                <div className="w-2 h-2 mt-2 rounded-full bg-primary"></div>
                <div>
                  <p className="text-sm text-slate-900 dark:text-white">
                    <span className="font-semibold">{log.user.name}</span> {log.action} <Badge variant="default" className="ml-1">{log.entity}</Badge>
                  </p>
                  <span className="text-xs text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
            {activity?.length === 0 && <p className="text-sm text-slate-500">No recent activity.</p>}
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, bg }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center">
    <div className={`p-3 rounded-xl ${bg} ${color} mr-4`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value !== undefined ? value : '-'}</h3>
    </div>
  </div>
);

export default Dashboard;
