import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, MoreVertical, X, Edit2, Trash2, HelpCircle } from 'lucide-react';

export default function SupportCenter() {
  const [tickets, setTickets] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All Priority');
  const [statusFilter, setStatusFilter] = useState('All Status');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    subject: '',
    clinic_id: '',
    priority: '2',
    status: '1'
  });

  const [editFormData, setEditFormData] = useState({
    id: '',
    subject: '',
    clinic_id: '',
    priority: '2',
    status: '1'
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

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/support.php');
      const data = await res.json();
      if (data && data.status === 'success') {
        setTickets(data.tickets || []);
        setClinics(data.clinics || []);
      }
    } catch (err) {
      console.error('Failed to fetch support tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!formData.subject.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/support.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        setIsModalOpen(false);
        setFormData({ subject: '', clinic_id: '', priority: '2', status: '1' });
        fetchTickets();
      } else {
        alert(data.message || 'Failed to create support ticket.');
      }
    } catch (err) {
      console.error('Error creating ticket:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (ticket) => {
    setActiveDropdownId(null);
    setEditFormData({
      id: ticket.id,
      subject: ticket.subject || '',
      clinic_id: ticket.clinic_id || '',
      priority: String(ticket.priority_code || '2'),
      status: String(ticket.status_code || '1')
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!editFormData.subject.trim() || !editFormData.id) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/support.php', {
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
        fetchTickets();
      } else {
        alert(data.message || 'Failed to update ticket.');
      }
    } catch (err) {
      console.error('Error updating ticket:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTicket = async (ticketId, subject) => {
    setActiveDropdownId(null);
    if (!window.confirm(`Are you sure you want to delete support ticket #${ticketId} ("${subject}")?`)) return;

    try {
      const res = await fetch('/api/support.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _method: 'DELETE',
          id: ticketId
        })
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        fetchTickets();
      } else {
        alert(data.message || 'Failed to delete ticket.');
      }
    } catch (err) {
      console.error('Error deleting ticket:', err);
    }
  };

  // Filter tickets
  const filteredTickets = tickets.filter(t => {
    const searchMatch = (t.subject || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (t.clinic_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                        String(t.id).includes(searchQuery);

    const priorityMatch = priorityFilter === 'All Priority' || 
                          (t.priority || '').toLowerCase() === priorityFilter.toLowerCase();

    const statusMatch = statusFilter === 'All Status' || 
                        (t.status || '').toLowerCase() === statusFilter.toLowerCase();

    return searchMatch && priorityMatch && statusMatch;
  });

  const getPriorityBadgeClass = (p) => {
    const lower = (p || '').toLowerCase();
    if (lower === 'urgent' || lower === 'high') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (lower === 'medium') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-blue-50 text-blue-700 border-blue-200';
  };

  const getStatusBadgeClass = (s) => {
    const lower = (s || '').toLowerCase();
    if (lower === 'open') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (lower === 'in progress') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (lower === 'resolved') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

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
            placeholder="Search tickets by subject, clinic or ticket ID..."
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select 
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 text-slate-600 font-medium"
          >
            <option>All Priority</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Urgent</option>
          </select>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 text-slate-600 font-medium"
          >
            <option>All Status</option>
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
            <option>Closed</option>
          </select>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" /> New Ticket
          </button>
        </div>
      </div>

      {/* Table - Dynamic from help_support DB table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto" ref={dropdownRef}>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="py-3 px-4 w-16">#</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Clinic</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created At</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    Loading support tickets from database...
                  </td>
                </tr>
              ) : filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    No support tickets found in database.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t, idx) => {
                  const isMenuOpen = activeDropdownId === t.id;

                  return (
                    <tr key={t.id || idx} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono text-blue-600 font-bold">#{t.id}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{t.subject}</td>
                      <td className="py-3 px-4 text-slate-600">{t.clinic_name || 'General Support'}</td>
                      <td className="py-3 px-4">
                        <span className={`font-bold px-2 py-0.5 rounded text-[11px] border ${getPriorityBadgeClass(t.priority)}`}>
                          {t.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-bold px-2 py-0.5 rounded text-[11px] border ${getStatusBadgeClass(t.status)}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {t.created_at ? new Date(t.created_at).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="py-3 px-4 text-right relative">
                        <button 
                          onClick={() => setActiveDropdownId(isMenuOpen ? null : t.id)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Actions Menu Dropdown */}
                        {isMenuOpen && (
                          <div className="absolute right-4 top-10 w-36 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-30 text-left divide-y divide-slate-50">
                            <button
                              onClick={() => handleOpenEdit(t)}
                              className="w-full px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                              <span>Edit Ticket</span>
                            </button>
                            <button
                              onClick={() => handleDeleteTicket(t.id, t.subject)}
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
      </div>

      {/* New Ticket Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleCreateTicket} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Create Support Ticket</h3>
                <p className="text-xs text-slate-500 mt-0.5">Submit a new support ticket in help_support database table.</p>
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
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Ticket Information</h4>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Subject *</label>
                <input 
                  type="text" 
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g. Login issue, Prescription print error" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Clinic</label>
                  <select 
                    value={formData.clinic_id}
                    onChange={(e) => setFormData({ ...formData, clinic_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                  >
                    <option value="">General Support</option>
                    {clinics.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Priority</label>
                  <select 
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                  >
                    <option value="1">Low</option>
                    <option value="2">Medium</option>
                    <option value="3">High</option>
                    <option value="4">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                  >
                    <option value="1">Open</option>
                    <option value="2">In Progress</option>
                    <option value="3">Resolved</option>
                    <option value="4">Closed</option>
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
                {submitting ? 'Submitting...' : 'Create Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Ticket Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleUpdateTicket} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Edit Support Ticket</h3>
                <p className="text-xs text-slate-500 mt-0.5">Update ticket details in help_support table (ID #{editFormData.id}).</p>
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
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Ticket Information</h4>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Subject *</label>
                <input 
                  type="text" 
                  required
                  value={editFormData.subject}
                  onChange={(e) => setEditFormData({ ...editFormData, subject: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800" 
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Clinic</label>
                  <select 
                    value={editFormData.clinic_id}
                    onChange={(e) => setEditFormData({ ...editFormData, clinic_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                  >
                    <option value="">General Support</option>
                    {clinics.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Priority</label>
                  <select 
                    value={editFormData.priority}
                    onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                  >
                    <option value="1">Low</option>
                    <option value="2">Medium</option>
                    <option value="3">High</option>
                    <option value="4">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status</label>
                  <select 
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800"
                  >
                    <option value="1">Open</option>
                    <option value="2">In Progress</option>
                    <option value="3">Resolved</option>
                    <option value="4">Closed</option>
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
