import React, { useState } from 'react';
import { Plus, FileCode2, Edit, X } from 'lucide-react';

export default function AdminTemplates() {
  const [showModal, setShowModal] = useState(false);
  const [templates, setTemplates] = useState([
    {
      id: 1,
      title: 'Standard Prescription',
      category: 'Prescription',
      description: 'Default prescription layout with clinic header & Rx lines.'
    },
    {
      id: 2,
      title: 'Discharge Summary',
      category: 'Discharge',
      description: 'Comprehensive patient discharge and medication advice summary.'
    },
    {
      id: 3,
      title: 'Lab Test Report',
      category: 'Lab Report',
      description: 'Clean lab result layout with reference ranges.'
    }
  ]);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Prescription',
    description: '',
    body: ''
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title) return;

    const newTpl = {
      id: templates.length + 1,
      title: formData.title,
      category: formData.category,
      description: formData.description || 'Custom clinical document template.'
    };

    setTemplates([...templates, newTpl]);
    setFormData({ title: '', category: 'Prescription', description: '', body: '' });
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Document Templates</h2>
          <p className="text-xs text-slate-500">Create and manage templates for prescriptions, invoices and reports.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-xs self-start sm:self-auto cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" /> New Template
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {templates.map(tpl => (
          <div key={tpl.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <FileCode2 className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase">{tpl.category}</span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{tpl.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{tpl.description}</p>
            </div>
            <button className="w-full border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold text-xs py-2 rounded-xl transition-colors flex items-center justify-center gap-1 cursor-pointer">
              <Edit className="w-3.5 h-3.5" /> Use Template
            </button>
          </div>
        ))}
      </div>

      {/* New Template Popover / Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <FileCode2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Create New Template</h3>
                  <p className="text-xs text-slate-500">Design custom prescription or report format</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Template Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Pediatric Prescription"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option>Prescription</option>
                    <option>Discharge Summary</option>
                    <option>Lab Report</option>
                    <option>Referral Letter</option>
                    <option>Consent Form</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short summary of when to use this template..."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Template Body / Content</label>
                <textarea
                  rows="3"
                  value={formData.body}
                  onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                  placeholder="Insert template structure & placeholders..."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
