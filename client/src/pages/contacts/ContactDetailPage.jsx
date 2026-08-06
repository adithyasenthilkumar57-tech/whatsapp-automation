import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { contactsAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import { ArrowLeft, Save, Trash2, Phone, Mail, Building, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    async function loadContact() {
      try {
        setLoading(true);
        const res = await contactsAPI.get(id);
        setContact(res.data);
        setFormData({
          name: res.data.name || '',
          phone: res.data.phone || '',
          email: res.data.email || '',
          business: res.data.business || '',
          city: res.data.city || '',
          notes: res.data.notes || '',
          status: res.data.status || 'ACTIVE',
        });
      } catch (err) {
        toast.error('Failed to load contact');
        navigate('/contacts');
      } finally {
        setLoading(false);
      }
    }
    loadContact();
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await contactsAPI.update(id, formData);
      toast.success('Contact updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update contact');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading contact details..." />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/contacts')}>
          Back to Contacts
        </Button>
        <Badge status={formData.status} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact Info Form */}
        <Card title="Edit Contact Details" className="md:col-span-2">
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Phone Number"
              icon={Phone}
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Email"
                icon={Mail}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <Input
                label="Business"
                icon={Building}
                value={formData.business}
                onChange={(e) => setFormData({ ...formData, business: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="City"
                icon={MapPin}
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
              <div>
                <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-900 dark:text-dark-100 input-focus"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="INVALID">Invalid</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                Notes
              </label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-900 dark:text-dark-100 input-focus"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" icon={Save} loading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        </Card>

        {/* Messaging History */}
        <Card title="Recent Message Activity">
          <div className="space-y-3">
            {contact?.messageLogs?.length === 0 ? (
              <p className="text-xs text-dark-400 text-center py-6">No message history for this contact</p>
            ) : (
              contact?.messageLogs?.map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-gray-50 dark:bg-dark-700/40 border border-gray-100 dark:border-dark-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-dark-800 dark:text-dark-200">
                      {log.templateName || 'Message'}
                    </span>
                    <Badge status={log.status} />
                  </div>
                  <p className="text-xs text-dark-400">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
