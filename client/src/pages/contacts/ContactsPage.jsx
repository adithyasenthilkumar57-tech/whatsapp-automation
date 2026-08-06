import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { contactsAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { UserPlus, Upload, Download, Tag, Trash2, Edit, Eye, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // New Contact Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: '',
    phone: '',
    email: '',
    business: '',
    city: '',
    notes: '',
  });
  const [addLoading, setAddLoading] = useState(false);

  const navigate = useNavigate();

  const fetchContacts = async (page = 1) => {
    try {
      setLoading(true);
      const res = await contactsAPI.list({
        page,
        limit: 20,
        search,
        status: statusFilter || undefined,
      });
      setContacts(res.data);
      setPagination(res.pagination);
    } catch (err) {
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts(1);
  }, [search, statusFilter]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      await contactsAPI.delete(deleteId);
      toast.success('Contact deleted');
      setDeleteId(null);
      fetchContacts(pagination.page);
    } catch (err) {
      toast.error(err.message || 'Failed to delete contact');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await contactsAPI.export();
      const url = window.URL.createObjectURL(new Blob([res]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'contacts.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Contacts exported to CSV');
    } catch (err) {
      toast.error('Failed to export contacts');
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!addFormData.phone) {
      toast.error('Phone number is required');
      return;
    }
    try {
      setAddLoading(true);
      await contactsAPI.create(addFormData);
      toast.success('Contact created successfully');
      setShowAddModal(false);
      setAddFormData({ name: '', phone: '', email: '', business: '', city: '', notes: '' });
      fetchContacts(1);
    } catch (err) {
      toast.error(err.message || 'Failed to create contact');
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">Contact Management</h1>
          <p className="text-sm text-dark-400">Manage, filter, import, and export authorized customer contacts</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" size="sm" icon={Download} onClick={handleExport}>
            Export CSV
          </Button>
          <Button variant="secondary" size="sm" icon={Upload} onClick={() => navigate('/contacts/import')}>
            Import Contacts
          </Button>
          <Button variant="primary" size="sm" icon={UserPlus} onClick={() => setShowAddModal(true)}>
            Add Contact
          </Button>
        </div>
      </div>

      {/* Filters Card */}
      <Card>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name, phone, business..." />
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-800 dark:text-dark-200 input-focus"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="INVALID">Invalid</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Contacts Table Card */}
      <Card>
        {loading ? (
          <Loader text="Loading contacts..." />
        ) : contacts.length === 0 ? (
          <EmptyState
            title="No contacts found"
            description="Start by adding contacts manually or importing a CSV/XLSX file."
            actionLabel="Import Contacts"
            onAction={() => navigate('/contacts/import')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-dark-400 border-b border-gray-100 dark:border-dark-700">
                <tr>
                  <th className="pb-3 font-semibold">Name / Business</th>
                  <th className="pb-3 font-semibold">Phone</th>
                  <th className="pb-3 font-semibold">Email</th>
                  <th className="pb-3 font-semibold">City</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-700/50">
                {contacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-gray-50/50 dark:hover:bg-dark-700/30">
                    <td className="py-3 font-medium text-dark-900 dark:text-dark-100">
                      <div>{contact.name || 'Unnamed Contact'}</div>
                      {contact.business && <div className="text-xs text-dark-400 font-normal">{contact.business}</div>}
                    </td>
                    <td className="py-3 font-mono text-xs text-dark-700 dark:text-dark-300">
                      +{contact.phone}
                    </td>
                    <td className="py-3 text-dark-600 dark:text-dark-300 text-xs">
                      {contact.email || '-'}
                    </td>
                    <td className="py-3 text-dark-600 dark:text-dark-300 text-xs">
                      {contact.city || '-'}
                    </td>
                    <td className="py-3">
                      <Badge status={contact.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/contacts/${contact.id}`)}
                          className="p-1.5 rounded-lg text-dark-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10"
                          title="View Contact"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(contact.id)}
                          className="p-1.5 rounded-lg text-dark-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                          title="Delete Contact"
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
          onPageChange={(page) => fetchContacts(page)}
        />
      </Card>

      {/* Add Contact Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Contact">
        <form onSubmit={handleAddContact} className="space-y-4">
          <Input
            label="Phone Number (Required)"
            placeholder="e.g. 14155552671 (with country code)"
            value={addFormData.phone}
            onChange={(e) => setAddFormData({ ...addFormData, phone: e.target.value })}
            icon={Phone}
            required
          />
          <Input
            label="Full Name"
            placeholder="John Doe"
            value={addFormData.name}
            onChange={(e) => setAddFormData({ ...addFormData, name: e.target.value })}
          />
          <Input
            label="Business / Company"
            placeholder="Acme Corp"
            value={addFormData.business}
            onChange={(e) => setAddFormData({ ...addFormData, business: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Email Address"
              type="email"
              placeholder="john@example.com"
              value={addFormData.email}
              onChange={(e) => setAddFormData({ ...addFormData, email: e.target.value })}
            />
            <Input
              label="City"
              placeholder="New York"
              value={addFormData.city}
              onChange={(e) => setAddFormData({ ...addFormData, city: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={addLoading}>
              Save Contact
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Contact"
        message="Are you sure you want to delete this contact? Message history associated with this contact will be preserved."
        loading={deleteLoading}
      />
    </div>
  );
}
