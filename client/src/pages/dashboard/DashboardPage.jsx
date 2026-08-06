import { useEffect, useState } from 'react';
import { dashboardAPI } from '../../api';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import { Users, Send, AlertTriangle, CheckCircle, TrendingUp, Activity } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [statsRes, activityRes, chartRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getActivity(),
          dashboardAPI.getChart(),
        ]);
        setStats(statsRes.data);
        setActivity(activityRes.data);
        setChartData(chartRes.data);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) return <Loader text="Loading dashboard metrics..." />;

  const statCards = [
    {
      title: 'Total Contacts',
      value: stats?.contacts?.total || 0,
      subtext: `${stats?.contacts?.active || 0} Active`,
      icon: Users,
      color: 'text-brand-500',
      bg: 'bg-brand-50 dark:bg-brand-500/10',
    },
    {
      title: 'Messages Sent',
      value: stats?.messages?.sent || 0,
      subtext: `${stats?.messages?.delivered || 0} Delivered`,
      icon: Send,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    },
    {
      title: 'Failed Messages',
      value: stats?.messages?.failed || 0,
      subtext: 'Delivery failures',
      icon: AlertTriangle,
      color: 'text-rose-500',
      bg: 'bg-rose-50 dark:bg-rose-500/10',
    },
    {
      title: 'Success Rate',
      value: `${stats?.messages?.successRate || 0}%`,
      subtext: 'Overall delivery rate',
      icon: TrendingUp,
      color: 'text-sky-500',
      bg: 'bg-sky-50 dark:bg-sky-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">Dashboard</h1>
        <p className="text-sm text-dark-400">Real-time overview of your WhatsApp messaging platform</p>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">{card.title}</p>
                <h2 className="text-2xl font-extrabold text-dark-900 dark:text-dark-100 mt-1">{card.value}</h2>
                <p className="text-xs text-dark-400 mt-1">{card.subtext}</p>
              </div>
              <div className={`w-12 h-12 rounded-2xl ${card.bg} ${card.color} flex items-center justify-center`}>
                <card.icon className="w-6 h-6" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Analytics Chart & Recent Campaigns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Messages Chart */}
        <Card title="Messaging Trends (Last 7 Days)" className="lg:col-span-2">
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#fff',
                  }}
                />
                <Area type="monotone" dataKey="sent" stroke="#10b981" fillOpacity={1} fill="url(#colorSent)" name="Sent" />
                <Area type="monotone" dataKey="failed" stroke="#f43f5e" fillOpacity={1} fill="url(#colorFailed)" name="Failed" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Recent Campaigns */}
        <Card title="Active & Recent Campaigns">
          <div className="space-y-3">
            {activity?.recentCampaigns?.length === 0 ? (
              <p className="text-xs text-dark-400 text-center py-8">No campaigns created yet</p>
            ) : (
              activity?.recentCampaigns?.map((campaign) => (
                <div key={campaign.id} className="p-3 rounded-xl bg-gray-50 dark:bg-dark-700/40 border border-gray-100 dark:border-dark-700/50 flex items-center justify-between">
                  <div className="min-w-0 flex-1 mr-2">
                    <p className="text-sm font-semibold text-dark-900 dark:text-dark-100 truncate">{campaign.name}</p>
                    <p className="text-xs text-dark-400 mt-0.5">
                      {campaign.sentCount} / {campaign.totalContacts} sent
                    </p>
                  </div>
                  <Badge status={campaign.status} />
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Recent Message Activity */}
      <Card title="Recent Activity Log">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-dark-400 border-b border-gray-100 dark:border-dark-700">
              <tr>
                <th className="pb-3 font-semibold">Recipient</th>
                <th className="pb-3 font-semibold">Template</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-700/50">
              {activity?.recentMessages?.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-xs text-dark-400">
                    No message activity recorded
                  </td>
                </tr>
              ) : (
                activity?.recentMessages?.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-700/30">
                    <td className="py-3 font-medium text-dark-800 dark:text-dark-200">
                      {log.contact?.name || log.phone}
                    </td>
                    <td className="py-3 text-dark-500 dark:text-dark-400 text-xs">
                      {log.templateName || 'Direct Message'}
                    </td>
                    <td className="py-3">
                      <Badge status={log.status} />
                    </td>
                    <td className="py-3 text-right text-xs text-dark-400">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
