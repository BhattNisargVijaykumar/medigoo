import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, ShieldCheck, MoreVertical, X, Edit2, Trash2, KeyRound } from 'lucide-react';

export default function RolePermissions() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    role: ''
  });

  const [editFormData, setEditFormData] = useState({
    id: '',
    name: '',
    role: ''
  });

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

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/roles.php');
      const data = await res.json();
      if (data && data.status === 'success') {
        setRoles(data.roles || []);
      }
    } catch (err) {
      console.error('Failed to fetch roles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/roles.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        setIsCreateModalOpen(false);
        setFormData({ name: '', role: '' });
        fetchRoles();
      } else {
        alert(data.message || 'Failed to create role.');
      }
    } catch (err) {
      console.error('Error creating role:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (r) => {
    setActiveDropdownId(null);
    setEditFormData({
      id: r.id,
      name: r.name || '',
      role: r.role || ''
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateRole = async (e) => {
    e.preventDefault();
    if (!editFormData.name.trim() || !editFormData.id) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/roles.php', {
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
        fetchRoles();
      } else {
        alert(data.message || 'Failed to update role.');
      }
    } catch (err) {
      console.error('Error updating role:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRole = async (roleId, roleName) => {
    setActiveDropdownId(null);
    if (!window.confirm(`Are you sure you want to delete role "${roleName}"?`)) return;

    try {
      const res = await fetch('/api/roles.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _method: 'DELETE',
          id: roleId
        })
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        fetchRoles();
      } else {
        alert(data.message || 'Failed to delete role.');
      }
    } catch (err) {
      console.error('Error deleting role:', err);
    }
  };

  const filteredRoles = roles.filter(r => {
    return (r.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
           (r.role || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
           (r.access_portal || '').toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roles or access portal details..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" /> Create Role
          </button>
        </div>
      </div>

      {/* Table - Dynamic from medigo_role DB table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto" ref={dropdownRef}>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="py-3 px-4 w-12">#</th>
                <th className="py-3 px-4">Role Name</th>
                <th className="py-3 px-4">Role Key</th>
                <th className="py-3 px-4">Access Portal Details</th>
                <th className="py-3 px-4">Assigned Users</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    Loading roles & portal details from medigo_role...
                  </td>
                </tr>
              ) : filteredRoles.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    No roles found in medigo_role database table.
                  </td>
                </tr>
              ) : (
                filteredRoles.map((r, idx) => {
                  const isMenuOpen = activeDropdownId === r.id;

                  return (
                    <tr key={r.id || idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-400 font-bold">{r.id}</td>
                      <td className="py-3 px-4 font-bold text-slate-800">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>{r.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">{r.role}</td>
                      <td className="py-3 px-4 font-semibold text-blue-600">
                        <div className="flex items-center gap-1.5 bg-blue-50/70 border border-blue-100 px-2.5 py-1 rounded-lg w-fit">
                          <KeyRound className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{r.access_portal || `${r.name} Portal`}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800">
                        <span className="bg-slate-100 px-2.5 py-1 rounded-full text-slate-700">
                          {r.user_count || 0} users
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right relative">
                        <button 
                          onClick={() => setActiveDropdownId(isMenuOpen ? null : r.id)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Actions Dropdown */}
                        {isMenuOpen && (
                          <div className="absolute right-4 top-10 w-36 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-30 text-left divide-y divide-slate-50">
                            <button
                              onClick={() => handleOpenEdit(r)}
                              className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                              <span>Edit Role</span>
                            </button>
                            <button
                              onClick={() => handleDeleteRole(r.id, r.name)}
                              className="w-full px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>Delete Role</span>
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
      </div>

      {/* Create Role Modal Popup */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleCreateRole} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Create Role</h3>
                <p className="text-xs text-slate-500 mt-0.5">Saves into medigo_role database table.</p>
              </div>
              <button 
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Role Name *</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Senior Radiologist" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Role Key (Optional)</label>
                <input 
                  type="text" 
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="e.g. radiologist (auto-generated if empty)" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 text-xs">
              <button 
                type="button"
                onClick={() => setIsCreateModalOpen(false)} 
                className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold px-5 py-2.5 rounded-xl"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Role'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Role Modal Popup */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleUpdateRole} className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Edit Role</h3>
                <p className="text-xs text-slate-500 mt-0.5">Update role in medigo_role (ID #{editFormData.id}).</p>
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
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Role Name *</label>
                <input 
                  type="text" 
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Role Key *</label>
                <input 
                  type="text" 
                  required
                  value={editFormData.role}
                  onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                />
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



