import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { campaignsAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import Pagination from '../../components/common/Pagination';
import { ArrowLeft, Play, Pause, StopCircle, CheckCircle, AlertTriangle, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const fetchCampaignDetail = async () => {
    try {
      setLoading(true);
      const [campRes, logsRes] = await Promise.all([
        campaignsAPI.get(id),
        campaignsAPI.getLogs(id, { page: 1, limit: 50 }),
      ]);
      setCampaign(campRes.data);
      setLogs(logsRes.data);
      setPagination(logsRes.pagination);
    } catch (err) {
      toast.error('Failed to load campaign details');
      navigate('/campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaignDetail();
  }, [id]);

  const handleStart = async () => {
    try {
      await campaignsAPI.start(id);
      toast.success('Campaign started!');
      fetchCampaignDetail();
    } catch (err) {
      toast.error(err.message || 'Failed to start campaign');
    }
  };

  const handlePause = async () => {
    try {
      await campaignsAPI.pause(id);
      toast.success('Campaign paused');
      fetchCampaignDetail();
    } catch (err) {
      toast.error(err.message || 'Failed to pause campaign');
    }
  };

  const handleStop = async () => {
    try {
      await campaignsAPI.stop(id);
      toast.success('Campaign stopped');
      fetchCampaignDetail();
    } catch (err) {
      toast.error(err.message || 'Failed to stop campaign');
    }
  };

  if (loading) return <Loader text="Loading campaign details & message logs..." />;

  const percentSent = campaign.totalContacts > 0 ? Math.round((campaign.sentCount / campaign.totalContacts) * 100) : 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/campaigns')}>
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">{campaign.name}</h1>
            <p className="text-xs text-dark-400">Template: {campaign.template?.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge status={campaign.status} />
          {['DRAFT', 'SCHEDULED', 'PAUSED'].includes(campaign.status) && (
            <Button variant="primary" size="sm" icon={Play} onClick={handleStart}>
              Start Campaign
            </Button>
          )}
          {campaign.status === 'RUNNING' && (
            <Button variant="secondary" size="sm" icon={Pause} onClick={handlePause}>
              Pause
            </Button>
          )}
          {['RUNNING', 'PAUSED'].includes(campaign.status) && (
            <Button variant="danger" size="sm" icon={StopCircle} onClick={handleStop}>
              Stop
            </Button>
          )}
        </div>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="text-center">
          <p className="text-xs text-dark-400 uppercase font-semibold">Total Audience</p>
          <p className="text-2xl font-extrabold text-dark-900 dark:text-dark-100 mt-1">{campaign.totalContacts}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-dark-400 uppercase font-semibold">Sent Messages</p>
          <p className="text-2xl font-extrabold text-emerald-500 mt-1">{campaign.sentCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-dark-400 uppercase font-semibold">Failed Messages</p>
          <p className="text-2xl font-extrabold text-rose-500 mt-1">{campaign.failedCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-dark-400 uppercase font-semibold">Completion</p>
          <p className="text-2xl font-extrabold text-brand-500 mt-1">{percentSent}%</p>
        </Card>
      </div>

      {/* Campaign Message Logs Table */}
      <Card title="Live Campaign Delivery Logs">
        {logs.length === 0 ? (
          <p className="text-xs text-dark-400 text-center py-8">No message logs recorded yet. Start the campaign to transmit messages.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="uppercase text-dark-400 border-b border-gray-100 dark:border-dark-700">
                <tr>
                  <th className="pb-3 font-semibold">Recipient</th>
                  <th className="pb-3 font-semibold">Phone</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Error Message</th>
                  <th className="pb-3 font-semibold text-right">Sent Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-700/30">
                    <td className="py-3 font-medium text-dark-900 dark:text-dark-100">
                      {log.contact?.name || 'Contact'}
                    </td>
                    <td className="py-3 font-mono text-dark-700 dark:text-dark-300">+{log.phone}</td>
                    <td className="py-3">
                      <Badge status={log.status} />
                    </td>
                    <td className="py-3 text-rose-500 max-w-xs truncate">
                      {log.errorMessage || '-'}
                    </td>
                    <td className="py-3 text-right text-dark-400">
                      {log.sentAt ? new Date(log.sentAt).toLocaleTimeString() : '-'}
                    </td>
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
          onPageChange={(p) => {
            campaignsAPI.getLogs(id, { page: p, limit: 50 }).then((res) => {
              setLogs(res.data);
              setPagination(res.pagination);
            });
          }}
        />
      </Card>
    </div>
  );
}
