import { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import { useNavigate } from 'react-router-dom';
import { Shield, Users, MessageSquare, Send, Activity } from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadAdminStats() {
      try {
        setLoading(true);
        const res = await adminAPI.getStats();
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAdminStats();
  }, []);

  if (loading) return <Loader text="Loading system statistics..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">Admin Panel</h1>
        <p className="text-sm text-dark-400">System-wide monitoring, user management, and audit logs</p>
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">Total Users</p>
              <h2 className="text-2xl font-extrabold text-dark-900 dark:text-dark-100 mt-1">{stats?.totalUsers || 0}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">Total Contacts</p>
              <h2 className="text-2xl font-extrabold text-dark-900 dark:text-dark-100 mt-1">{stats?.totalContacts || 0}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <MessageSquare className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">Total Messages</p>
              <h2 className="text-2xl font-extrabold text-dark-900 dark:text-dark-100 mt-1">{stats?.totalMessages || 0}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Send className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider">Total Campaigns</p>
              <h2 className="text-2xl font-extrabold text-dark-900 dark:text-dark-100 mt-1">{stats?.totalCampaigns || 0}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-500/10 text-sky-500 flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Admin Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="User Management" action={<Button size="sm" variant="secondary" onClick={() => navigate('/admin/users')}>Manage Users</Button>}>
          <p className="text-xs text-dark-400">View registered users, change roles (User / Admin), or remove user access.</p>
        </Card>

        <Card title="Audit & System Logs" action={<Button size="sm" variant="secondary" onClick={() => navigate('/admin/logs')}>View Audit Logs</Button>}>
          <p className="text-xs text-dark-400">Review system activity logs, IP tracking, and user actions.</p>
        </Card>
      </div>
    </div>
  );
}
