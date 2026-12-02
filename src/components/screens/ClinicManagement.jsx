import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Filter, MoreVertical, Building2, X, Edit2, Trash2 } from 'lucide-react';

export default function ClinicManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [clinics, setClinics] = useState([]);
  const [plans, setPlans] = useState([]);
  const [totalClinics, setTotalClinics] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState('All Plans');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // New clinic form state
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    phone: '',
    subscription_id: '',
    is_active: '1'
  });

  // Edit clinic form state
  const [editFormData, setEditFormData] = useState({
    id: '',
    name: '',
    location: '',
    phone: '',
    subscription_id: '',
    is_active: '1'
  });

  const [submitting, setSubmitting] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setActiveDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchClinics = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/clinics.php');
      const data = await res.json();
      if (data && data.status === 'success') {
        setClinics(data.clinics || []);
        setPlans(data.plans || []);
        setTotalClinics(data.total_clinics || (data.clinics ? data.clinics.length : 0));
      }
    } catch (err) {
      console.error('Failed to fetch clinics from DB:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClinics();
  }, []);

  const handleCreateClinic = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/clinics.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        setIsModalOpen(false);
        setFormData({ name: '', location: '', phone: '', subscription_id: '', is_active: '1' });
        fetchClinics();
      }
    } catch (err) {
      console.error('Error creating clinic:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEditModal = (clinic) => {
    setActiveDropdownId(null);
    setEditFormData({
      id: clinic.id,
      name: clinic.name || '',
      location: clinic.location || '',
      phone: clinic.phone_number || '',
      subscription_id: clinic.subscription_id || '',
      is_active: String(clinic.is_active ?? '1')
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateClinic = async (e) => {
    e.preventDefault();
    if (!editFormData.name.trim() || !editFormData.id) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/clinics.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _method: 'PUT',
          ...editFormData
        })
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        setIsEditModalOpen(false);
        fetchClinics();
      } else {
        alert(data.message || 'Failed to update clinic.');
      }
    } catch (err) {
      console.error('Error updating clinic:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClinic = async (clinicId, clinicName) => {
    setActiveDropdownId(null);
    if (!window.confirm(`Are you sure you want to delete clinic "${clinicName}"?`)) return;

    try {
      const res = await fetch('/api/clinics.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _method: 'DELETE',
          id: clinicId
        })
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        fetchClinics();
      } else {
        alert(data.message || 'Failed to delete clinic.');
      }
    } catch (err) {
      console.error('Error deleting clinic:', err);
    }
  };

  // Filtered clinic rows
  const filteredClinics = clinics.filter(c => {
    const nameMatch = (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                      (c.location || '').toLowerCase().includes(searchQuery.toLowerCase());
    const planMatch = planFilter === 'All Plans' || (c.plan_name || '').toLowerCase() === planFilter.toLowerCase();
    const isAct = Number(c.is_active) === 1;
    const statusMatch = statusFilter === 'All Status' || 
                        (statusFilter === 'Active' && isAct) || 
                        (statusFilter === 'Inactive' && !isAct);
    return nameMatch && planMatch && statusMatch;
  });

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clinics by name or location..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select 
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 text-slate-600 font-medium"
          >
            <option>All Plans</option>
            {plans.map(p => (
              <option key={p.id} value={p.name}>{p.name}</option>
            ))}
          </select>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 text-slate-600 font-medium"
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" /> Create Clinic
          </button>
        </div>
      </div>

      {/* Table Container - Powered by Database */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto" ref={dropdownRef}>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 w-12">#</th>
                <th className="py-3 px-4">Clinic Name</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4">Users</th>
                <th className="py-3 px-4">Doctors</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created At</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-8 text-center text-slate-400">
                    Loading clinic data from database...
                  </td>
                </tr>
              ) : filteredClinics.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-8 text-center text-slate-400">
                    No clinics found in database.
                  </td>
                </tr>
              ) : (
                filteredClinics.map((c, idx) => {
                  const isActive = Number(c.is_active) === 1;
                  const isMenuOpen = activeDropdownId === c.id;

                  return (
                    <tr key={c.id || idx} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-400">{c.id}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800 flex items-center gap-2">
                        <div className="w-7 h-7 rounded bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                          <Building2 className="w-4 h-4" />
                        </div>
                        {c.name}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{c.location || 'N/A'}</td>
                      <td className="py-3 px-4">
                        <span className="bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded border border-slate-200">
                          {c.plan_name || 'N/A'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">0</td>
                      <td className="py-3 px-4 font-semibold text-slate-700">0</td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold px-2 py-0.5 rounded-full text-[11px] border ${
                          isActive 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {c.created_at ? new Date(c.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-right relative">
                        <button 
                          onClick={() => setActiveDropdownId(isMenuOpen ? null : c.id)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Action Menu Dropdown */}
                        {isMenuOpen && (
                          <div className="absolute right-4 top-10 w-36 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-30 text-left divide-y divide-slate-50">
                            <button
                              onClick={() => handleOpenEditModal(c)}
                              className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                              <span>Edit Clinic</span>
                            </button>
                            <button
                              onClick={() => handleDeleteClinic(c.id, c.name)}
                              className="w-full px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>Showing {filteredClinics.length} of {totalClinics} clinics</span>
          <div className="flex items-center gap-1 font-mono text-xs">
            <span className="px-2 py-1 bg-blue-600 text-white rounded font-bold">1</span>
          </div>
        </div>
      </div>

      {/* Create New Clinic Modal Popup */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleCreateClinic} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Register New Clinic</h3>
                <p className="text-xs text-slate-500 mt-0.5">Provision a new clinic in medigo_clinic database table.</p>
              </div>
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Clinic Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Clinic Name *</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Sunrise Care Clinic" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">City / Location</label>
                  <input 
                    type="text" 
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Ahmedabad" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Contact & Options</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Contact Phone</label>
                  <input 
                    type="text" 
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Subscription Plan (Optional)</label>
                  <select
                    value={formData.subscription_id}
                    onChange={(e) => setFormData({ ...formData, subscription_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                  >
                    <option value="">Select Plan (Optional)</option>
                    {plans.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Status</label>
                <select
                  value={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 text-xs">
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)} 
                className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold px-5 py-2.5 rounded-xl"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Clinic'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Clinic Modal Popup */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleUpdateClinic} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Edit Clinic Details</h3>
                <p className="text-xs text-slate-500 mt-0.5">Update clinic information in medigo_clinic table (ID #{editFormData.id}).</p>
              </div>
              <button 
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Clinic Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Clinic Name *</label>
                  <input 
                    type="text" 
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">City / Location</label>
                  <input 
                    type="text" 
                    value={editFormData.location}
                    onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Contact & Options</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Contact Phone</label>
                  <input 
                    type="text" 
                    value={editFormData.phone}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Subscription Plan</label>
                  <select
                    value={editFormData.subscription_id}
                    onChange={(e) => setEditFormData({ ...editFormData, subscription_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                  >
                    <option value="">Select Plan (Optional)</option>
                    {plans.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Status</label>
                <select
                  value={editFormData.is_active}
                  onChange={(e) => setEditFormData({ ...editFormData, is_active: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                >
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 text-xs">
              <button 
                type="button" 
                onClick={() => setIsEditModalOpen(false)} 
                className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold px-5 py-2.5 rounded-xl"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
