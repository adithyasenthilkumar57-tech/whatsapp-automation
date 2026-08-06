import { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Pagination from '../../components/common/Pagination';
import Loader from '../../components/common/Loader';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SystemLogsPage() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchLogs = async (page = 1) => {
    try {
      setLoading(true);
      const res = await adminAPI.getLogs({ page, limit: 50 });
      setLogs(res.data);
      setPagination(res.pagination);
    } catch (err) {
      console.error('Failed to load activity logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, []);

  if (loading) return <Loader text="Loading audit logs..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/admin')}>
            Back to Admin
          </Button>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">System Activity Logs</h1>
        </div>
      </div>

      <Card>
        {logs.length === 0 ? (
          <p className="text-xs text-dark-400 text-center py-8">No activity logs recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="uppercase text-dark-400 border-b border-gray-100 dark:border-dark-700">
                <tr>
                  <th className="pb-3 font-semibold">User</th>
                  <th className="pb-3 font-semibold">Action</th>
                  <th className="pb-3 font-semibold">Entity</th>
                  <th className="pb-3 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-700/50">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-700/30">
                    <td className="py-2.5 text-dark-900 dark:text-dark-100 font-sans font-medium">
                      {log.user ? `${log.user.firstName} (${log.user.email})` : 'System'}
                    </td>
                    <td className="py-2.5 text-brand-600 dark:text-brand-400 font-bold">{log.action}</td>
                    <td className="py-2.5 text-dark-600 dark:text-dark-300">{log.entity}</td>
                    <td className="py-2.5 text-dark-400 font-sans">{new Date(log.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={pagination.limit}
          onPageChange={(p) => fetchLogs(p)}
        />
      </Card>
    </div>
  );
}
