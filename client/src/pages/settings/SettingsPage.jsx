import { useEffect, useState } from 'react';
import { settingsAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Loader from '../../components/common/Loader';
import { Save, Key, PhoneCall, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [formData, setFormData] = useState({
    metaAccessToken: '',
    phoneNumberId: '',
    webhookVerifyToken: '',
    businessName: '',
    timezone: 'UTC',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Test Connection state
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        const res = await settingsAPI.get();
        setFormData({
          metaAccessToken: '', // Leave empty unless changing
          phoneNumberId: res.data.phoneNumberId || '',
          webhookVerifyToken: res.data.webhookVerifyToken || '',
          businessName: res.data.businessName || '',
          timezone: res.data.timezone || 'UTC',
        });
      } catch (err) {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await settingsAPI.update(formData);
      toast.success('WhatsApp API settings updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setTesting(true);
      setTestResult(null);
      const res = await settingsAPI.testConnection();
      setTestResult(res.data);
      if (res.data.connected) {
        toast.success('WhatsApp Cloud API connected successfully!');
      } else {
        toast.error(`Connection failed: ${res.data.error}`);
      }
    } catch (err) {
      toast.error(err.message || 'Test connection failed');
    } finally {
      setTesting(false);
    }
  };

  if (loading) return <Loader text="Loading API settings..." />;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">WhatsApp API & App Settings</h1>
        <p className="text-sm text-dark-400">Configure official Meta WhatsApp Cloud API credentials and preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Settings Form */}
        <Card title="Official WhatsApp Cloud API Credentials" className="md:col-span-2">
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Meta Access Token (System User Permanent Token)"
              type="password"
              icon={Key}
              placeholder="EAAG..."
              value={formData.metaAccessToken}
              onChange={(e) => setFormData({ ...formData, metaAccessToken: e.target.value })}
              helperText="Encrypted at rest using AES-256-GCM"
            />

            <Input
              label="Phone Number ID"
              icon={PhoneCall}
              placeholder="e.g. 1092837465098"
              value={formData.phoneNumberId}
              onChange={(e) => setFormData({ ...formData, phoneNumberId: e.target.value })}
            />

            <Input
              label="Webhook Verify Token"
              icon={ShieldCheck}
              placeholder="Custom verification token string"
              value={formData.webhookVerifyToken}
              onChange={(e) => setFormData({ ...formData, webhookVerifyToken: e.target.value })}
            />

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Input
                label="Business Name"
                placeholder="My Business"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              />

              <div>
                <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                  Timezone
                </label>
                <select
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-900 dark:text-dark-100 input-focus"
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York (EST)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-dark-700">
              <Button type="submit" variant="primary" icon={Save} loading={saving}>
                Save Settings
              </Button>
            </div>
          </form>
        </Card>

        {/* API Connection Diagnostics */}
        <Card title="API Diagnostics">
          <div className="space-y-4 text-center py-2">
            <p className="text-xs text-dark-400">
              Verify that your Meta Access Token and Phone Number ID are valid and authorized by Meta.
            </p>

            <Button
              variant="secondary"
              className="w-full"
              loading={testing}
              onClick={handleTestConnection}
            >
              Test WhatsApp Connection
            </Button>

            {testResult && (
              <div
                className={`p-4 rounded-2xl border text-left text-xs space-y-1.5 ${
                  testResult.connected
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-800 dark:text-rose-300'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  {testResult.connected ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500" />
                  )}
                  {testResult.connected ? 'Connected to Meta API' : 'Connection Failed'}
                </div>

                {testResult.connected ? (
                  <>
                    <p>Phone: {testResult.phoneNumber}</p>
                    <p>Quality Rating: {testResult.qualityRating}</p>
                    <p>Verified Name: {testResult.verifiedName}</p>
                  </>
                ) : (
                  <p>{testResult.error}</p>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
