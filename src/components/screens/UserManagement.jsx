import React, { useState, useEffect, useRef } from 'react';
import { Search, Download, UserPlus, Filter, MoreVertical, X, Edit2, Trash2, User } from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({
    all: 0,
    admins: 0,
    doctors: 0,
    reception: 0,
    patient: 0,
    pharmacy: 0,
    inactive: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All Users');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role_id: '2',
    is_active: '1'
  });

  const [editFormData, setEditFormData] = useState({
    id: '',
    email: '',
    password: '',
    role_id: '2',
    is_active: '1'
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

  const [dbRoles, setDbRoles] = useState([]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/users.php');
      const data = await res.json();
      if (data && data.status === 'success') {
        setUsers(data.users || []);
        setCounts(data.counts || {
          all: 0, admins: 0, doctors: 0, reception: 0, patient: 0, pharmacy: 0, inactive: 0
        });
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await fetch('/api/roles.php');
      const data = await res.json();
      if (data && data.status === 'success' && Array.isArray(data.roles)) {
        setDbRoles(data.roles);
      }
    } catch (err) {
      console.error('Failed to fetch roles:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!formData.email.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/users.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        setIsModalOpen(false);
        setFormData({ email: '', password: '', role_id: '2', is_active: '1' });
        fetchUsers();
      } else {
        alert(data.message || 'Failed to create user.');
      }
    } catch (err) {
      console.error('Error creating user:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (user) => {
    setActiveDropdownId(null);
    setEditFormData({
      id: user.id,
      email: user.email || '',
      password: '',
      role_id: String(user.role_id || 2),
      is_active: String(user.is_active ?? 1)
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editFormData.email.trim() || !editFormData.id) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/users.php', {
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
        fetchUsers();
      } else {
        alert(data.message || 'Failed to update user.');
      }
    } catch (err) {
      console.error('Error updating user:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId, userEmail) => {
    setActiveDropdownId(null);
    if (!window.confirm(`Are you sure you want to delete user account "${userEmail}"?`)) return;

    try {
      const res = await fetch('/api/users.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _method: 'DELETE',
          id: userId
        })
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        fetchUsers();
      } else {
        alert(data.message || 'Failed to delete user.');
      }
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const tabs = [
    { label: 'All Users', count: counts.all },
    { label: 'Admins', count: counts.admins },
    { label: 'Doctors', count: counts.doctors },
    { label: 'Reception', count: counts.reception },
    { label: 'Pharmacy', count: counts.pharmacy },
    { label: 'Patient', count: counts.patient },
    { label: 'Inactive', count: counts.inactive },
  ];

  // Filter users based on tab, search query, and role dropdown
  const filteredUsers = users.filter(u => {
    const roleId = Number(u.role_id);
    const isAct = Number(u.is_active) === 1;

    // Tab filter
    let tabMatch = true;
    if (activeTab === 'Admins') tabMatch = (roleId === 1 || roleId === 2);
    else if (activeTab === 'Doctors') tabMatch = (roleId === 3);
    else if (activeTab === 'Reception') tabMatch = (roleId === 4);
    else if (activeTab === 'Patient') tabMatch = (roleId === 5);
    else if (activeTab === 'Pharmacy') tabMatch = (roleId === 6);
    else if (activeTab === 'Inactive') tabMatch = (!isAct);

    // Search query filter
    const searchMatch = (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (u.role_name || '').toLowerCase().includes(searchQuery.toLowerCase());

    // Role dropdown filter
    const roleMatch = roleFilter === 'All Roles' || (u.role_name || '').toLowerCase() === roleFilter.toLowerCase();

    return tabMatch && searchMatch && roleMatch;
  });

  return (
    <div className="space-y-6">
      {/* Category Tabs with Dynamic Database Counts */}
      <div className="border-b border-slate-200 flex gap-4 overflow-x-auto text-xs">
        {tabs.map(tab => (
          <button
            key={tab.label}
            onClick={() => setActiveTab(tab.label)}
            className={`pb-2.5 font-medium whitespace-nowrap transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === tab.label
                ? 'border-blue-600 text-blue-600 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 text-slate-600 font-medium"
          >
            <option value="All Roles">All Roles</option>
            {dbRoles.length > 0 ? (
              dbRoles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)
            ) : (
              <>
                <option>Super Admin</option>
                <option>Admin</option>
                <option>Doctor</option>
                <option>Reception</option>
                <option>Patient</option>
                <option>Pharmacy</option>
                <option>Clinic</option>
              </>
            )}
          </select>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 shadow-xs"
          >
            <UserPlus className="w-4 h-4" /> Add User
          </button>
        </div>
      </div>

      {/* Table Container - Dynamic from Database */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto" ref={dropdownRef}>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 w-12">#</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created At</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    Loading users from database...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    No users found in database for this view.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u, idx) => {
                  const isActive = Number(u.is_active) === 1;
                  const isMenuOpen = activeDropdownId === u.id;

                  return (
                    <tr key={u.id || idx} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-400">{u.id}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800 flex items-center gap-2">
                        <div className="w-7 h-7 rounded bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                          <User className="w-4 h-4" />
                        </div>
                        {u.name}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className="bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded border border-blue-200 text-[11px]">
                          {u.role_name}
                        </span>
                      </td>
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
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-right relative">
                        <button 
                          onClick={() => setActiveDropdownId(isMenuOpen ? null : u.id)}
                          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Actions Menu Dropdown */}
                        {isMenuOpen && (
                          <div className="absolute right-4 top-10 w-36 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-30 text-left divide-y divide-slate-50">
                            <button
                              onClick={() => handleOpenEdit(u)}
                              className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                              <span>Edit User</span>
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u.id, u.email)}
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
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>Showing {filteredUsers.length} of {counts.all} users</span>
        </div>
      </div>

      {/* Add New User Modal Popup */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleCreateUser} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Add New System User</h3>
                <p className="text-xs text-slate-500 mt-0.5">Create a user account in medigo_users database table.</p>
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
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Account Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email Address *</label>
                  <input 
                    type="email" 
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="user@medigoo.fit" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Password</label>
                  <input 
                    type="password" 
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Leave blank for 123456" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Role & Status</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Role *</label>
                  <select 
                    value={formData.role_id}
                    onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium"
                  >
                    {dbRoles.length > 0 ? (
                      dbRoles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)
                    ) : (
                      <>
                        <option value="1">Super Admin</option>
                        <option value="2">Admin</option>
                        <option value="3">Doctor</option>
                        <option value="4">Reception</option>
                        <option value="5">Patient</option>
                        <option value="6">Pharmacy</option>
                        <option value="7">Clinic</option>
                      </>
                    )}
                  </select>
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
                {submitting ? 'Creating...' : 'Save User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit User Modal Popup */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleUpdateUser} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Edit System User</h3>
                <p className="text-xs text-slate-500 mt-0.5">Update user account details (ID #{editFormData.id}).</p>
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
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Account Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email Address *</label>
                  <input 
                    type="email" 
                    required
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">New Password (Optional)</label>
                  <input 
                    type="password" 
                    value={editFormData.password}
                    onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                    placeholder="Leave blank to keep current" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Role & Status</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Role *</label>
                  <select 
                    value={editFormData.role_id}
                    onChange={(e) => setEditFormData({ ...editFormData, role_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium"
                  >
                    {dbRoles.length > 0 ? (
                      dbRoles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)
                    ) : (
                      <>
                        <option value="1">Super Admin</option>
                        <option value="2">Admin</option>
                        <option value="3">Doctor</option>
                        <option value="4">Reception</option>
                        <option value="5">Patient</option>
                        <option value="6">Pharmacy</option>
                        <option value="7">Clinic</option>
                      </>
                    )}
                  </select>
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
