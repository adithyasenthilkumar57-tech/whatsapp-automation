import { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { Shield, Trash2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const navigate = useNavigate();

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);
      const res = await adminAPI.listUsers({ page, limit: 20, search });
      setUsers(res.data);
      setPagination(res.pagination);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(1);
  }, [search]);

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      await adminAPI.updateUserRole(userId, newRole);
      toast.success(`Role updated to ${newRole}`);
      fetchUsers(pagination.page);
    } catch (err) {
      toast.error(err.message || 'Failed to update role');
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      await adminAPI.deleteUser(deleteId);
      toast.success('User account deleted');
      setDeleteId(null);
      fetchUsers(pagination.page);
    } catch (err) {
      toast.error(err.message || 'Failed to delete user');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/admin')}>
            Back to Admin
          </Button>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">User Management</h1>
        </div>
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search users by name or email..." />
      </Card>

      <Card>
        {loading ? (
          <Loader text="Loading registered users..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-dark-400 border-b border-gray-100 dark:border-dark-700">
                <tr>
                  <th className="pb-3 font-semibold">User</th>
                  <th className="pb-3 font-semibold">Email</th>
                  <th className="pb-3 font-semibold">Role</th>
                  <th className="pb-3 font-semibold">Verification</th>
                  <th className="pb-3 font-semibold">Joined Date</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-700/50">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-700/30">
                    <td className="py-3 font-medium text-dark-900 dark:text-dark-100">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="py-3 text-dark-600 dark:text-dark-300 text-xs">{user.email}</td>
                    <td className="py-3">
                      <Badge status={user.role} />
                    </td>
                    <td className="py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          user.isEmailVerified
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400'
                        }`}
                      >
                        {user.isEmailVerified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-dark-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRoleToggle(user.id, user.role)}
                        >
                          Make {user.role === 'ADMIN' ? 'User' : 'Admin'}
                        </Button>
                        <button
                          onClick={() => setDeleteId(user.id)}
                          className="p-1.5 text-dark-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
          onPageChange={(page) => fetchUsers(page)}
        />
      </Card>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteUser}
        title="Delete User Account"
        message="Are you sure you want to permanently delete this user account and all their data?"
        loading={deleteLoading}
      />
    </div>
  );
}
