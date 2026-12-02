import React, { useState } from 'react';
import { Plus, Bell, MoreVertical, X } from 'lucide-react';

export default function AdminNotifications() {
  const [showModal, setShowModal] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'WhatsApp',
      message: 'Appointment reminder sent for Dr. Priya Sharma consultation',
      audience: 'Patients',
      status: 'Sent',
      sentAt: 'Jan 15, 2025 10:00 AM'
    },
    {
      id: 2,
      type: 'SMS',
      message: 'Clinic OPD schedule update for holiday weekend',
      audience: 'All Staff',
      status: 'Sent',
      sentAt: 'Oct 10, 2026 09:30 AM'
    }
  ]);

  const [formData, setFormData] = useState({
    type: 'WhatsApp',
    audience: 'Patients',
    message: '',
    priority: 'Normal'
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.message) return;

    const newNotif = {
      id: notifications.length + 1,
      type: formData.type,
      message: formData.message,
      audience: formData.audience,
      status: 'Sent',
      sentAt: 'Just Now'
    };

    setNotifications([newNotif, ...notifications]);
    setFormData({ type: 'WhatsApp', audience: 'Patients', message: '', priority: 'Normal' });
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Notifications Center</h2>
          <p className="text-xs text-slate-500">Send and manage SMS, WhatsApp and Email notifications.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-xs self-start sm:self-auto cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" /> Send Notification
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="py-3 px-4 w-12">#</th>
                <th className="py-3 px-4">Channel / Type</th>
                <th className="py-3 px-4">Message</th>
                <th className="py-3 px-4">Audience</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Sent At</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {notifications.map((n, idx) => (
                <tr key={n.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-4 font-semibold text-emerald-600 flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5" /> {n.type}
                  </td>
                  <td className="py-3 px-4 text-slate-700 max-w-xs truncate">{n.message}</td>
                  <td className="py-3 px-4 text-slate-600 font-medium">{n.audience}</td>
                  <td className="py-3 px-4">
                    <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded text-[11px]">{n.status}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono">{n.sentAt}</td>
                  <td className="py-3 px-4 text-right"><MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Send Notification Popover / Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Broadcast Notification</h3>
                  <p className="text-xs text-slate-500">Send instant SMS, WhatsApp or Email alert</p>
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Channel / Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option>WhatsApp</option>
                    <option>SMS</option>
                    <option>Email</option>
                    <option>App Push Notification</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={formData.audience}
                    onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option>Patients</option>
                    <option>All Staff</option>
                    <option>Doctors Only</option>
                    <option>Reception Desk</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notification Message *</label>
                <textarea
                  rows="3"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Type broadcast message content here..."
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
                  Send Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
