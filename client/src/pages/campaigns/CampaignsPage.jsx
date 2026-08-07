import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignsAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { Send, Plus, Play, Pause, StopCircle, Eye, Trash2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const navigate = useNavigate();

  const fetchCampaigns = async (page = 1) => {
    try {
      setLoading(true);
      const res = await campaignsAPI.list({
        page,
        limit: 20,
        status: statusFilter || undefined,
      });
      setCampaigns(res.data);
      setPagination(res.pagination);
    } catch (err) {
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns(1);
  }, [statusFilter]);

  const handleStart = async (id) => {
    try {
      await campaignsAPI.start(id);
      toast.success('Campaign started successfully!');
      fetchCampaigns(pagination.page);
    } catch (err) {
      toast.error(err.message || 'Failed to start campaign');
    }
  };

  const handlePause = async (id) => {
    try {
      await campaignsAPI.pause(id);
      toast.success('Campaign paused');
      fetchCampaigns(pagination.page);
    } catch (err) {
      toast.error(err.message || 'Failed to pause campaign');
    }
  };

  const handleStop = async (id) => {
    try {
      await campaignsAPI.stop(id);
      toast.success('Campaign stopped');
      fetchCampaigns(pagination.page);
    } catch (err) {
      toast.error(err.message || 'Failed to stop campaign');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      await campaignsAPI.delete(deleteId);
      toast.success('Campaign deleted');
      setDeleteId(null);
      fetchCampaigns(pagination.page);
    } catch (err) {
      toast.error(err.message || 'Failed to delete campaign');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">Campaign System</h1>
          <p className="text-sm text-dark-400">
            Create, schedule, start, pause, and monitor bulk messaging campaigns
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => navigate('/campaigns/new')}>
          Create Campaign
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex justify-between items-center">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-800 dark:text-dark-200 input-focus"
          >
            <option value="">All Campaign Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="RUNNING">Running</option>
            <option value="PAUSED">Paused</option>
            <option value="COMPLETED">Completed</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </Card>

      {/* Campaign List Table */}
      <Card>
        {loading ? (
          <Loader text="Loading campaigns..." />
        ) : campaigns.length === 0 ? (
          <EmptyState
            title="No campaigns found"
            description="Create your first campaign to start reaching customers on WhatsApp."
            actionLabel="Create Campaign"
            onAction={() => navigate('/campaigns/new')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-dark-400 border-b border-gray-100 dark:border-dark-700">
                <tr>
                  <th className="pb-3 font-semibold">Campaign Name</th>
                  <th className="pb-3 font-semibold">Template</th>
                  <th className="pb-3 font-semibold">Progress</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-700/50">
                {campaigns.map((camp) => (
                  <tr key={camp.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-700/30">
                    <td className="py-3 font-medium text-dark-900 dark:text-dark-100">
                      <div>{camp.name}</div>
                      <div className="text-xs text-dark-400 font-normal">
                        Created {new Date(camp.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-3 text-dark-600 dark:text-dark-300 text-xs">
                      {camp.template?.name || '-'}
                    </td>
                    <td className="py-3">
                      <div className="w-44">
                        <div className="flex justify-between text-xs text-dark-400 mb-1">
                          <span>
                            {camp.sentCount} sent {camp.failedCount > 0 ? <span className="text-rose-500 font-semibold">({camp.failedCount} failed)</span> : ''} / {camp.totalContacts}
                          </span>
                          <span>{camp.totalContacts > 0 ? Math.round(((camp.sentCount + (camp.failedCount || 0)) / camp.totalContacts) * 100) : 0}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-1.5 overflow-hidden flex">
                          <div
                            className="bg-brand-500 h-1.5 transition-all duration-300"
                            style={{
                              width: `${camp.totalContacts > 0 ? (camp.sentCount / camp.totalContacts) * 100 : 0}%`,
                            }}
                          />
                          <div
                            className="bg-rose-500 h-1.5 transition-all duration-300"
                            style={{
                              width: `${camp.totalContacts > 0 ? ((camp.failedCount || 0) / camp.totalContacts) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <Badge status={camp.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {['DRAFT', 'SCHEDULED', 'PAUSED'].includes(camp.status) && (
                          <button
                            onClick={() => handleStart(camp.id)}
                            className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
                            title="Start / Resume Campaign"
                          >
                            <Play className="w-4 h-4 fill-emerald-500" />
                          </button>
                        )}
                        {camp.status === 'RUNNING' && (
                          <button
                            onClick={() => handlePause(camp.id)}
                            className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10"
                            title="Pause Campaign"
                          >
                            <Pause className="w-4 h-4 fill-amber-500" />
                          </button>
                        )}
                        {['RUNNING', 'PAUSED'].includes(camp.status) && (
                          <button
                            onClick={() => handleStop(camp.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                            title="Stop Campaign"
                          >
                            <StopCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/campaigns/${camp.id}`)}
                          className="p-1.5 rounded-lg text-dark-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {['DRAFT', 'SCHEDULED'].includes(camp.status) && (
                          <button
                            onClick={() => setDeleteId(camp.id)}
                            className="p-1.5 rounded-lg text-dark-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                            title="Delete Campaign"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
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
          onPageChange={(page) => fetchCampaigns(page)}
        />
      </Card>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Campaign"
        message="Are you sure you want to delete this campaign? Draft or scheduled campaigns will be deleted permanently."
        loading={deleteLoading}
      />
    </div>
  );
}
