import React, { useState } from 'react';
import { Plus, Building2, MoreVertical, X } from 'lucide-react';

export default function AdminDepartments() {
  const [showModal, setShowModal] = useState(false);
  const [departments, setDepartments] = useState([
    {
      id: 1,
      name: 'General Medicine',
      description: 'Primary care and general health consultations',
      head: 'Dr. Priya Sharma',
      doctors: 4,
      status: 'Active'
    },
    {
      id: 2,
      name: 'Cardiology',
      description: 'Heart care, ECG, and cardiovascular diagnosis',
      head: 'Dr. Rajesh Patel',
      doctors: 3,
      status: 'Active'
    }
  ]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    head: 'Dr. Priya Sharma',
    doctors: '2',
    location: 'Floor 1, Block A'
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name) return;

    const newDept = {
      id: departments.length + 1,
      name: formData.name,
      description: formData.description || 'Specialized clinical care',
      head: formData.head,
      doctors: Number(formData.doctors) || 1,
      status: 'Active'
    };

    setDepartments([newDept, ...departments]);
    setFormData({ name: '', description: '', head: 'Dr. Priya Sharma', doctors: '2', location: 'Floor 1, Block A' });
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Departments</h2>
          <p className="text-xs text-slate-500">Manage clinic departments, services and department heads.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-xs self-start sm:self-auto cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" /> Add Department
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="py-3 px-4 w-12">#</th>
                <th className="py-3 px-4">Department Name</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Head</th>
                <th className="py-3 px-4">Doctors</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {departments.map((dept, idx) => (
                <tr key={dept.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-blue-600" /> {dept.name}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{dept.description}</td>
                  <td className="py-3 px-4 text-slate-700 font-medium">{dept.head}</td>
                  <td className="py-3 px-4 font-bold text-slate-800">{dept.doctors}</td>
                  <td className="py-3 px-4">
                    <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded text-[11px]">{dept.status}</span>
                  </td>
                  <td className="py-3 px-4 text-right"><MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Department Popover / Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Add Department</h3>
                  <p className="text-xs text-slate-500">Create a new clinical department unit</p>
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
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Dermatology"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Head of Department</label>
                  <select
                    value={formData.head}
                    onChange={(e) => setFormData({ ...formData, head: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option>Dr. Priya Sharma</option>
                    <option>Dr. Rajesh Patel</option>
                    <option>Dr. Vikram Rao</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Floor</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Floor 2, OPD Wing"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Overview of department medical services..."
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
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
