import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { templatesAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Loader from '../../components/common/Loader';
import { ArrowLeft, Save, Eye, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TemplateEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    category: 'general',
    body: '',
    status: 'ACTIVE',
  });

  const [testVariables, setTestVariables] = useState({
    name: 'John Doe',
    business: 'Acme Corp',
    city: 'New York',
    email: 'john@example.com',
  });

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isNew) {
      async function loadTemplate() {
        try {
          setLoading(true);
          const res = await templatesAPI.get(id);
          setFormData({
            name: res.data.name,
            category: res.data.category,
            body: res.data.body,
            status: res.data.status,
          });
        } catch (err) {
          toast.error('Failed to load template');
          navigate('/templates');
        } finally {
          setLoading(false);
        }
      }
      loadTemplate();
    }
  }, [id]);

  // Extract variables dynamically from body
  const detectedVariables = Array.from(formData.body.matchAll(/\{\{(\w+)\}\}/g)).map(
    (m) => m[1]
  );
  const uniqueVariables = Array.from(new Set(detectedVariables));

  // Render preview body with test variables
  const renderPreview = () => {
    let text = formData.body;
    uniqueVariables.forEach((v) => {
      const val = testVariables[v] || `[${v}]`;
      text = text.replace(new RegExp(`\\{\\{${v}\\}\\}`, 'g'), val);
    });
    return text;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.body) {
      toast.error('Template name and body are required');
      return;
    }

    try {
      setSaving(true);
      if (isNew) {
        await templatesAPI.create(formData);
        toast.success('Template created successfully');
      } else {
        await templatesAPI.update(id, formData);
        toast.success('Template updated successfully');
      }
      navigate('/templates');
    } catch (err) {
      toast.error(err.message || 'Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  const insertVariable = (varName) => {
    setFormData((prev) => ({
      ...prev,
      body: prev.body + ` {{${varName}}}`,
    }));
  };

  if (loading) return <Loader text="Loading template editor..." />;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/templates')}>
          Back to Templates
        </Button>
        <Button variant="primary" icon={Save} loading={saving} onClick={handleSave}>
          {isNew ? 'Create Template' : 'Save Changes'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor Form */}
        <Card title={isNew ? 'New Template' : 'Edit Template'}>
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Template Name"
              placeholder="e.g. Welcome Message, Summer Promotion"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-900 dark:text-dark-100 input-focus"
                >
                  <option value="general">General</option>
                  <option value="marketing">Marketing</option>
                  <option value="utility">Utility</option>
                  <option value="support">Support</option>
                </select>
              </div>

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
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-dark-700 dark:text-dark-300">
                  Message Body
                </label>
                <span className="text-xs text-dark-400">Insert variables below:</span>
              </div>

              {/* Variable Quick-Add Buttons */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {['name', 'business', 'city', 'email'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => insertVariable(v)}
                    className="px-2.5 py-1 bg-brand-50 hover:bg-brand-100 dark:bg-brand-500/10 dark:hover:bg-brand-500/20 text-brand-600 dark:text-brand-400 rounded-lg text-xs font-mono font-semibold transition-colors flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> +{`{{${v}}}`}
                  </button>
                ))}
              </div>

              <textarea
                rows={6}
                placeholder="Hello {{name}}, welcome to {{business}}! We are located in {{city}}..."
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                className="w-full px-4 py-3 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-900 dark:text-dark-100 font-mono input-focus"
                required
              />
            </div>
          </form>
        </Card>

        {/* Live Preview & Variable Tester */}
        <div className="space-y-6">
          <Card title="Live WhatsApp Chat Preview">
            <div className="p-4 bg-[#efeae2] dark:bg-dark-900 rounded-2xl border border-gray-200 dark:border-dark-700 shadow-inner">
              <div className="max-w-xs bg-white dark:bg-dark-800 rounded-2xl rounded-tl-none p-4 shadow-md space-y-2 border border-gray-100 dark:border-dark-700">
                <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">Nexeon Business</p>
                <p className="text-sm text-dark-800 dark:text-dark-100 font-sans whitespace-pre-wrap leading-relaxed">
                  {renderPreview() || <span className="italic text-dark-400">Message template preview will appear here...</span>}
                </p>
                <div className="text-right">
                  <span className="text-[10px] text-dark-400">10:42 AM</span>
                </div>
              </div>
            </div>
          </Card>

          {uniqueVariables.length > 0 && (
            <Card title="Test Variable Values">
              <div className="space-y-3">
                {uniqueVariables.map((v) => (
                  <Input
                    key={v}
                    label={`{{${v}}}`}
                    value={testVariables[v] || ''}
                    onChange={(e) =>
                      setTestVariables({ ...testVariables, [v]: e.target.value })
                    }
                  />
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
