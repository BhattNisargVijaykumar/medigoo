import React, { useState, useEffect } from 'react';
import { Plus, Check, X, Edit, Layers, Trash2 } from 'lucide-react';

export default function SubscriptionManagement() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    offer_price: '1999',
    actual_price: '2999',
    duration_months: '1',
    description: '',
    is_popular: 0,
    is_active: 1
  });

  const [editFormData, setEditFormData] = useState({
    id: '',
    name: '',
    code: '',
    offer_price: '0',
    actual_price: '0',
    duration_months: '1',
    description: '',
    is_popular: 0,
    is_active: 1
  });

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/subscriptions.php');
      const data = await res.json();
      if (data && data.status === 'success') {
        setPlans(data.plans || []);
      }
    } catch (err) {
      console.error('Failed to fetch subscription plans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const parseFeatures = (desc) => {
    if (!desc) return [];
    try {
      const cleaned = desc.replace(/^\{|\}$/g, '').replace(/'/g, '');
      return cleaned.split(',').map(s => s.trim()).filter(Boolean);
    } catch (e) {
      return [desc];
    }
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/subscriptions.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        setIsCreateModalOpen(false);
        setFormData({ 
          name: '', 
          code: '', 
          offer_price: '1999', 
          actual_price: '2999',
          duration_months: '1',
          description: '', 
          is_popular: 0, 
          is_active: 1 
        });
        fetchPlans();
      } else {
        alert(data.message || 'Failed to create plan.');
      }
    } catch (err) {
      console.error('Error creating plan:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (plan) => {
    setEditFormData({
      id: plan.id,
      name: plan.name || '',
      code: plan.code || '',
      offer_price: String(plan.offer_price || plan.plan_price || '0'),
      actual_price: String(plan.actual_price || '0'),
      duration_months: String(plan.duration_months || '1'),
      description: plan.description || '',
      is_popular: Number(plan.is_popular || 0),
      is_active: Number(plan.is_active ?? 1)
    });
    setIsEditModalOpen(true);
  };

  const handleUpdatePlan = async (e) => {
    e.preventDefault();
    if (!editFormData.name.trim() || !editFormData.id) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/subscriptions.php', {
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
        fetchPlans();
      } else {
        alert(data.message || 'Failed to update plan.');
      }
    } catch (err) {
      console.error('Error updating plan:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePlan = async (planId, planName) => {
    if (!window.confirm(`Are you sure you want to delete subscription plan "${planName}"?`)) return;

    try {
      const res = await fetch('/api/subscriptions.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _method: 'DELETE',
          id: planId
        })
      });
      const data = await res.json();
      if (data && data.status === 'success') {
        setIsEditModalOpen(false);
        fetchPlans();
      } else {
        alert(data.message || 'Failed to delete plan.');
      }
    } catch (err) {
      console.error('Error deleting plan:', err);
    }
  };

  return (
    <div className="space-y-5">
      {/* Pricing Cards Grid - Compact Layout, up to 5 in a row dynamically */}
      {loading ? (
        <div className="bg-white p-6 text-center text-xs text-slate-400 rounded-xl border border-slate-200">
          Loading active subscription plans & details...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
          {plans
            .filter((p) => Number(p.detail_is_active ?? p.is_active) === 1)
            .map((plan) => {
              const isPopular = Number(plan.is_popular) === 1;
              const featuresList = parseFeatures(plan.description);

              const offerPriceNum = Number(plan.offer_price || plan.plan_price || 0);
              const actualPriceNum = Number(plan.actual_price || 0);

              const mainPriceDisplay = offerPriceNum > 0 ? `₹${offerPriceNum.toLocaleString()}` : (actualPriceNum > 0 ? `₹${actualPriceNum.toLocaleString()}` : 'Custom');
              const showActualPrice = actualPriceNum > offerPriceNum && offerPriceNum > 0;

              return (
                <div 
                  key={plan.id}
                  className={`bg-white p-4 rounded-xl shadow-2xs flex flex-col justify-between relative transition-all ${
                    isPopular ? 'border-2 border-blue-600 shadow-xs ring-1 ring-blue-500/10' : 'border border-slate-200'
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-2.5 right-3 bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
                      Popular
                    </span>
                  )}
                  <div>
                    <span className={`text-[11px] font-bold uppercase tracking-wider ${isPopular ? 'text-blue-600' : 'text-slate-500'}`}>
                      {plan.name}
                    </span>
                    
                    {/* Price display with offer_price & actual_price */}
                    <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-xl font-extrabold text-slate-900">{mainPriceDisplay}</span>
                      {showActualPrice && (
                        <span className="text-xs line-through text-slate-400 font-medium">
                          ₹{actualPriceNum.toLocaleString()}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 font-medium">/mo</span>
                    </div>

                    {/* Duration from subscription_plan_details */}
                    <div className="mt-0.5 text-[10px] text-blue-600 font-semibold">
                      Duration: {plan.duration_months || 1} Mo
                    </div>
                    
                    {featuresList.length > 0 && (
                      <ul className="mt-3 space-y-1.5 text-[11px] text-slate-600">
                        {featuresList.map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-1.5 leading-tight">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span className="truncate">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <button 
                    onClick={() => handleOpenEdit(plan)}
                    className={`mt-4 w-full font-semibold text-[11px] py-1.5 px-2 rounded-lg transition-colors flex items-center justify-center gap-1 ${
                      isPopular 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs' 
                        : 'border border-blue-600 text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    <Edit className="w-3 h-3" /> Edit Plan
                  </button>
                </div>
              );
            })}
        </div>
      )}

      {/* Feature Comparison Matrix Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800">Feature Comparison</h3>
            <p className="text-xs text-slate-500">Price details linked via subscription_plan_details table.</p>
          </div>
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-2 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" /> Create Plan
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase">
              <tr>
                <th className="py-3 px-4">Details / Features</th>
                {plans.map(p => (
                  <th key={p.id} className="py-3 px-4">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-medium text-slate-800">Offer Price (offer_price)</td>
                {plans.map(p => (
                  <td key={p.id} className="py-3 px-4 font-bold text-slate-900">
                    ₹{Number(p.offer_price || p.plan_price || 0).toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-medium text-slate-800">Actual Price (actual_price)</td>
                {plans.map(p => (
                  <td key={p.id} className="py-3 px-4 text-slate-500 line-through">
                    {Number(p.actual_price || 0) > 0 ? `₹${Number(p.actual_price).toLocaleString()}` : '-'}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-medium text-slate-800">Duration (duration_months)</td>
                {plans.map(p => (
                  <td key={p.id} className="py-3 px-4 text-slate-600">
                    {p.duration_months || 1} Month(s)
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-medium text-slate-800">Doctors Limit</td>
                {plans.map(p => {
                  const feats = parseFeatures(p.description);
                  const docFeat = feats.find(f => f.toLowerCase().includes('doctor')) || 'Up to 5 doctors';
                  return (
                    <td key={p.id} className="py-3 px-4 text-slate-600">
                      {docFeat}
                    </td>
                  );
                })}
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-medium text-slate-800">Storage Limit</td>
                {plans.map(p => {
                  const feats = parseFeatures(p.description);
                  const storeFeat = feats.find(f => f.toLowerCase().includes('storage')) || '5 GB storage';
                  return (
                    <td key={p.id} className="py-3 px-4 text-slate-600">
                      {storeFeat}
                    </td>
                  );
                })}
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-3 px-4 font-medium text-slate-800">Status</td>
                {plans.map(p => (
                  <td key={p.id} className="py-3 px-4 font-semibold text-emerald-600">
                    {Number(p.detail_is_active ?? p.is_active) === 1 ? 'Active' : 'Inactive'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Create New Plan Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleCreatePlan} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Create New Subscription Plan</h3>
                <p className="text-xs text-slate-500 mt-0.5">Saves to subscription_plan & subscription_plan_details tables.</p>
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
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Basic Information</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Plan Name *</label>
                  <div className="relative">
                    <Layers className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Basic, Standard, Premium" 
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Duration (Months)</label>
                  <input 
                    type="number" 
                    value={formData.duration_months}
                    onChange={(e) => setFormData({ ...formData, duration_months: e.target.value })}
                    placeholder="e.g. 1"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Price details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Offer Price (₹) *</label>
                  <input 
                    type="number" 
                    required
                    value={formData.offer_price}
                    onChange={(e) => setFormData({ ...formData, offer_price: e.target.value })}
                    placeholder="e.g. 1999" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Actual Price (₹)</label>
                  <input 
                    type="number" 
                    value={formData.actual_price}
                    onChange={(e) => setFormData({ ...formData, actual_price: e.target.value })}
                    placeholder="e.g. 2999" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Description & Features</h4>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Description / Features (comma separated)</label>
                <textarea 
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Up to 5 doctors, Basic features, 5 GB storage, Email support"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.is_popular === 1}
                    onChange={(e) => setFormData({ ...formData, is_popular: e.target.checked ? 1 : 0 })}
                  />
                  <span>Mark as Popular Tier</span>
                </label>
                <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.is_active === 1}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked ? 1 : 0 })}
                  />
                  <span>Is Active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button 
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs px-5 py-2.5 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-colors disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Plan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Plan Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleUpdatePlan} className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Edit Subscription Plan</h3>
                <p className="text-xs text-slate-500 mt-0.5">Update details in subscription_plan & subscription_plan_details (Plan ID #{editFormData.id}).</p>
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
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Basic Information</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Plan Name *</label>
                  <input 
                    type="text" 
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Duration (Months)</label>
                  <input 
                    type="number" 
                    value={editFormData.duration_months}
                    onChange={(e) => setEditFormData({ ...editFormData, duration_months: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Price details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Offer Price (₹) *</label>
                  <input 
                    type="number" 
                    required
                    value={editFormData.offer_price}
                    onChange={(e) => setEditFormData({ ...editFormData, offer_price: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Actual Price (₹)</label>
                  <input 
                    type="number" 
                    value={editFormData.actual_price}
                    onChange={(e) => setEditFormData({ ...editFormData, actual_price: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Description & Features</h4>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Description / Features (comma separated)</label>
                <textarea 
                  rows={3}
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={editFormData.is_popular === 1}
                    onChange={(e) => setEditFormData({ ...editFormData, is_popular: e.target.checked ? 1 : 0 })}
                  />
                  <span>Mark as Popular Tier</span>
                </label>
                <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={editFormData.is_active === 1}
                    onChange={(e) => setEditFormData({ ...editFormData, is_active: e.target.checked ? 1 : 0 })}
                  />
                  <span>Is Active</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => handleDeletePlan(editFormData.id, editFormData.name)}
                className="text-rose-600 hover:text-rose-700 font-semibold text-xs flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" /> Delete Plan
              </button>

              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs px-5 py-2.5 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
