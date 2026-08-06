import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { templatesAPI } from '../../api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { Plus, Edit3, Trash2, Code, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const navigate = useNavigate();

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const [tplRes, catRes] = await Promise.all([
        templatesAPI.list({ category: selectedCategory || undefined, search }),
        templatesAPI.getCategories(),
      ]);
      setTemplates(tplRes.data);
      setCategories(catRes.data);
    } catch (err) {
      toast.error('Failed to load message templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [search, selectedCategory]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      await templatesAPI.delete(deleteId);
      toast.success('Template deleted');
      setDeleteId(null);
      fetchTemplates();
    } catch (err) {
      toast.error(err.message || 'Failed to delete template');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-dark-100">Message Templates</h1>
          <p className="text-sm text-dark-400">
            Create reusable WhatsApp templates with dynamic variables like {'{{name}}'}, {'{{business}}'}
          </p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => navigate('/templates/new')}>
          Create Template
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <SearchBar value={search} onChange={setSearch} placeholder="Search templates..." />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-800 dark:text-dark-200 input-focus w-full sm:w-auto"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Template Grid */}
      {loading ? (
        <Loader text="Loading templates..." />
      ) : templates.length === 0 ? (
        <EmptyState
          title="No message templates"
          description="Create your first template to start sending automated campaigns."
          actionLabel="Create Template"
          onAction={() => navigate('/templates/new')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((tpl) => (
            <Card key={tpl.id} className="flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider">
                    {tpl.category}
                  </span>
                  <Badge status={tpl.status} />
                </div>
                <h3 className="text-base font-bold text-dark-900 dark:text-dark-100 mb-2">{tpl.name}</h3>
                <div className="p-3 bg-gray-50 dark:bg-dark-700/40 rounded-xl text-xs text-dark-700 dark:text-dark-300 font-mono whitespace-pre-wrap line-clamp-3 mb-3">
                  {tpl.body}
                </div>

                {tpl.variables?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {tpl.variables.map((varName) => (
                      <span
                        key={varName}
                        className="px-2 py-0.5 bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-md text-[10px] font-mono"
                      >
                        {`{{${varName}}}`}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100 dark:border-dark-700/50">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Edit3}
                  onClick={() => navigate(`/templates/${tpl.id}`)}
                >
                  Edit
                </Button>
                <button
                  onClick={() => setDeleteId(tpl.id)}
                  className="p-2 text-dark-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Template"
        message="Are you sure you want to delete this template? Existing campaigns using this template won't be affected."
        loading={deleteLoading}
      />
    </div>
  );
}
