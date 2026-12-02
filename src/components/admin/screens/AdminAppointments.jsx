import React, { useState } from 'react';
import { Calendar, Plus, Search, MoreVertical, X, Clock } from 'lucide-react';

export default function AdminAppointments() {
  const [activeTab, setActiveTab] = useState('All Appointments');
  const [showModal, setShowModal] = useState(false);
  const [appointments, setAppointments] = useState([
    {
      id: 1,
      dateTime: 'Jan 15, 2025 10:00 AM',
      patientName: 'Rahul Mehta',
      uhid: 'UHD001248',
      doctor: 'Dr. Priya Sharma',
      department: 'General Medicine',
      type: 'Consultation',
      status: 'Checked In'
    },
    {
      id: 2,
      dateTime: 'Oct 11, 2026 11:30 AM',
      patientName: 'Ananya Sharma',
      uhid: 'UHD001249',
      doctor: 'Dr. Rajesh Patel',
      department: 'Cardiology',
      type: 'Follow-up',
      status: 'Upcoming'
    }
  ]);

  const [formData, setFormData] = useState({
    patientName: '',
    uhid: '',
    doctor: 'Dr. Priya Sharma',
    department: 'General Medicine',
    dateTime: '',
    type: 'Consultation',
    status: 'Upcoming'
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.patientName || !formData.dateTime) return;

    const newAppt = {
      id: appointments.length + 1,
      dateTime: formData.dateTime,
      patientName: formData.patientName,
      uhid: formData.uhid || `UHD${Math.floor(100000 + Math.random() * 900000)}`,
      doctor: formData.doctor,
      department: formData.department,
      type: formData.type,
      status: formData.status
    };

    setAppointments([newAppt, ...appointments]);
    setFormData({
      patientName: '',
      uhid: '',
      doctor: 'Dr. Priya Sharma',
      department: 'General Medicine',
      dateTime: '',
      type: 'Consultation',
      status: 'Upcoming'
    });
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Appointments</h2>
          <p className="text-xs text-slate-500">Manage patient appointments, scheduling and status.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-xs self-start sm:self-auto cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" /> Book Appointment
        </button>
      </div>

      <div className="border-b border-slate-200 flex gap-4 text-xs font-medium text-slate-500 overflow-x-auto">
        {['All Appointments', 'Today', 'Upcoming', 'Completed', 'Cancelled'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2.5 transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === tab ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent hover:text-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="py-3 px-4 w-12">#</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Patient Name</th>
                <th className="py-3 px-4">UHID</th>
                <th className="py-3 px-4">Doctor</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((appt, idx) => (
                <tr key={appt.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">{appt.dateTime}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{appt.patientName}</td>
                  <td className="py-3 px-4 font-mono text-blue-600">{appt.uhid}</td>
                  <td className="py-3 px-4 text-slate-700">{appt.doctor}</td>
                  <td className="py-3 px-4 text-slate-600">{appt.department}</td>
                  <td className="py-3 px-4 text-slate-500">{appt.type}</td>
                  <td className="py-3 px-4">
                    <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                      appt.status === 'Checked In' ? 'bg-emerald-50 text-emerald-700' :
                      appt.status === 'Upcoming' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {appt.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right"><MoreVertical className="w-4 h-4 text-slate-400 cursor-pointer hover:text-slate-600" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Book Appointment Popover / Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Book New Appointment</h3>
                  <p className="text-xs text-slate-500">Schedule consultation slot for patient</p>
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.patientName}
                    onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                    placeholder="e.g. Rahul Mehta"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">UHID / Patient ID</label>
                  <input
                    type="text"
                    value={formData.uhid}
                    onChange={(e) => setFormData({ ...formData, uhid: e.target.value })}
                    placeholder="UHD001248 (Auto-generated if empty)"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Doctor</label>
                  <select
                    value={formData.doctor}
                    onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option>Dr. Priya Sharma</option>
                    <option>Dr. Rajesh Patel</option>
                    <option>Dr. Vikram Rao</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option>General Medicine</option>
                    <option>Cardiology</option>
                    <option>Dermatology</option>
                    <option>Orthopedics</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date & Time *</label>
                  <input
                    type="text"
                    required
                    value={formData.dateTime}
                    onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                    placeholder="Oct 12, 2026 10:30 AM"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Appointment Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option>Consultation</option>
                    <option>Follow-up</option>
                    <option>Emergency</option>
                    <option>Telehealth</option>
                  </select>
                </div>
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
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
