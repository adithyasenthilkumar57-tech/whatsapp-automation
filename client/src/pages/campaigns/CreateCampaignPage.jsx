import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { campaignsAPI, templatesAPI, contactsAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Loader from '../../components/common/Loader';
import { ArrowLeft, CheckCircle, Send, Users, MessageSquare, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CreateCampaignPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [contacts, setContacts] = useState([]);

  // Campaign Form State
  const [name, setName] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [selectedContactIds, setSelectedContactIds] = useState([]);
  const [scheduledAt, setScheduledAt] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [tplRes, cntRes] = await Promise.all([
          templatesAPI.list(),
          contactsAPI.list({ limit: 100, status: 'ACTIVE' }),
        ]);
        setTemplates(tplRes.data);
        setContacts(cntRes.data);
      } catch (err) {
        toast.error('Failed to load initial data');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSelectAllContacts = (e) => {
    if (e.target.checked) {
      setSelectedContactIds(contacts.map((c) => c.id));
    } else {
      setSelectedContactIds([]);
    }
  };

  const handleToggleContact = (id) => {
    if (selectedContactIds.includes(id)) {
      setSelectedContactIds(selectedContactIds.filter((cId) => cId !== id));
    } else {
      setSelectedContactIds([...selectedContactIds, id]);
    }
  };

  const handleCreateCampaign = async () => {
    if (!name || !selectedTemplateId || selectedContactIds.length === 0) {
      toast.error('Please complete all campaign creation steps');
      return;
    }

    try {
      setSubmitting(true);
      const res = await campaignsAPI.create({
        name,
        templateId: selectedTemplateId,
        contactIds: selectedContactIds,
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      });

      toast.success('Campaign created successfully!');
      navigate(`/campaigns/${res.data.id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to create campaign');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Preparing campaign wizard..." />;

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/campaigns')}>
          Back to Campaigns
        </Button>
        <div className="flex items-center gap-2">
          {['1. Setup & Template', '2. Audience', '3. Schedule & Launch'].map((label, idx) => (
            <span
              key={idx}
              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                step === idx + 1
                  ? 'bg-brand-500 text-white'
                  : step > idx + 1
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : 'bg-gray-100 text-gray-400 dark:bg-dark-700'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Step 1: Name & Template */}
      {step === 1 && (
        <Card title="Campaign Details & Template Selection">
          <div className="space-y-6">
            <Input
              label="Campaign Name"
              placeholder="e.g. Black Friday Flash Sale, July Newsletter"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-2">
                Select Message Template
              </label>
              {templates.length === 0 ? (
                <div className="p-6 text-center border-2 border-dashed border-gray-200 dark:border-dark-700 rounded-2xl">
                  <p className="text-sm text-dark-400 mb-3">No templates found. Please create a template first.</p>
                  <Button variant="secondary" size="sm" onClick={() => navigate('/templates/new')}>
                    Create Template
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {templates.map((tpl) => (
                    <div
                      key={tpl.id}
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        selectedTemplateId === tpl.id
                          ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10 shadow-sm'
                          : 'border-gray-200 dark:border-dark-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-dark-900 dark:text-dark-100">{tpl.name}</span>
                        <span className="text-[10px] uppercase font-semibold text-brand-600 dark:text-brand-400 bg-brand-100 dark:bg-brand-500/20 px-2 py-0.5 rounded-full">
                          {tpl.category}
                        </span>
                      </div>
                      <p className="text-xs text-dark-500 dark:text-dark-400 line-clamp-2 font-mono">{tpl.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <Button
                variant="primary"
                disabled={!name || !selectedTemplateId}
                onClick={() => setStep(2)}
              >
                Next: Select Audience
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Step 2: Select Contacts */}
      {step === 2 && (
        <Card title="Select Audience Contacts">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-700/40 rounded-xl">
              <label className="flex items-center gap-2 text-sm font-semibold text-dark-900 dark:text-dark-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedContactIds.length === contacts.length && contacts.length > 0}
                  onChange={handleSelectAllContacts}
                  className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                />
                Select All Active Contacts ({contacts.length})
              </label>
              <span className="text-xs text-brand-600 dark:text-brand-400 font-bold">
                {selectedContactIds.length} Selected
              </span>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-dark-700 border border-gray-100 dark:border-dark-700 rounded-2xl">
              {contacts.map((contact) => (
                <label
                  key={contact.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-dark-700/30 cursor-pointer text-sm"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedContactIds.includes(contact.id)}
                      onChange={() => handleToggleContact(contact.id)}
                      className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                    />
                    <div>
                      <p className="font-semibold text-dark-900 dark:text-dark-100">{contact.name || 'Unnamed'}</p>
                      <p className="text-xs text-dark-400 font-mono">+{contact.phone}</p>
                    </div>
                  </div>
                  <span className="text-xs text-dark-400">{contact.business || '-'}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-between pt-4 border-t border-gray-100 dark:border-dark-700">
              <Button variant="secondary" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                variant="primary"
                disabled={selectedContactIds.length === 0}
                onClick={() => setStep(3)}
              >
                Next: Review & Launch
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Step 3: Review & Schedule */}
      {step === 3 && (
        <Card title="Review & Launch Campaign">
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-dark-700/40 rounded-2xl">
                <p className="text-xs text-dark-400 uppercase tracking-wider font-semibold">Campaign Name</p>
                <p className="text-base font-bold text-dark-900 dark:text-dark-100 mt-1">{name}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-dark-700/40 rounded-2xl">
                <p className="text-xs text-dark-400 uppercase tracking-wider font-semibold">Template</p>
                <p className="text-base font-bold text-brand-600 dark:text-brand-400 mt-1">{selectedTemplate?.name}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-dark-700/40 rounded-2xl">
                <p className="text-xs text-dark-400 uppercase tracking-wider font-semibold">Total Audience</p>
                <p className="text-base font-bold text-dark-900 dark:text-dark-100 mt-1">{selectedContactIds.length} Recipients</p>
              </div>
            </div>

            <Input
              label="Schedule Launch Time (Optional - leave empty for immediate launch)"
              type="datetime-local"
              icon={Calendar}
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />

            <div className="flex justify-between pt-4 border-t border-gray-100 dark:border-dark-700">
              <Button variant="secondary" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button variant="primary" icon={Send} loading={submitting} onClick={handleCreateCampaign}>
                {scheduledAt ? 'Schedule Campaign' : 'Create & Save Campaign'}
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
