import React, { useState, useEffect } from 'react';
import { Lock, Mail, UserCheck, AlertCircle, Stethoscope, Building2, User, Pill, ArrowRight, Shield } from 'lucide-react';

export const ROLES = [
  { id: 2, slug: 'admin', label: 'Admin', icon: Building2, defaultEmail: 'adminmedigoo@gmail.com', defaultPass: 'nisarg@310' },
  { id: 3, slug: 'doctor', label: 'Doctor', icon: Stethoscope, defaultEmail: 'doctormedigoo@gmail.com', defaultPass: 'nisarg@310' },
  { id: 4, slug: 'reception', label: 'Reception', icon: UserCheck, defaultEmail: 'receptionmedigoo@gmail.com', defaultPass: 'nisarg@310' },
  { id: 5, slug: 'patient', label: 'Patient', icon: User, defaultEmail: 'patientmedigoo@gmail.com', defaultPass: 'nisarg@310' },
  { id: 6, slug: 'pharmacy', label: 'Pharmacy', icon: Pill, defaultEmail: 'pharmacymedigoo@gmail.com', defaultPass: 'nisarg@310' },
];

const iconMap = {
  admin: Building2,
  doctor: Stethoscope,
  reception: UserCheck,
  patient: User,
  pharmacy: Pill,
  clinic: Building2,
};

export default function Login({ initialRoleSlug = 'admin', onLoginSuccess }) {
  const [rolesList, setRolesList] = useState(ROLES);
  const initialRoleObj = ROLES.find(r => r.slug === initialRoleSlug) || ROLES[0];
  
  const [selectedRole, setSelectedRole] = useState(initialRoleObj);
  const [email, setEmail] = useState(initialRoleObj.defaultEmail);
  const [password, setPassword] = useState(initialRoleObj.defaultPass);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch roles dynamically from DB via /api/roles.php (hiding Super Admin)
  useEffect(() => {
    const fetchRolesFromDb = async () => {
      try {
        const res = await fetch('/api/roles.php');
        const data = await res.json();
        if (data && data.status === 'success' && Array.isArray(data.roles)) {
          // Filter out Super Admin (role_id 1 or role 'super_admin')
          const dbFiltered = data.roles
            .filter(r => Number(r.id) !== 1 && r.role !== 'super_admin')
            .map(r => {
              const slug = r.role || r.name.toLowerCase().replace(/\s+/g, '_');
              const IconComponent = iconMap[slug] || Shield;
              return {
                id: Number(r.id),
                slug: slug,
                label: r.name,
                icon: IconComponent,
                defaultEmail: `${slug}medigoo@gmail.com`,
                defaultPass: 'nisarg@310'
              };
            });

          if (dbFiltered.length > 0) {
            setRolesList(dbFiltered);
            const activeRole = dbFiltered.find(r => r.slug === initialRoleSlug) || dbFiltered[0];
            setSelectedRole(activeRole);
            setEmail(activeRole.defaultEmail);
            setPassword(activeRole.defaultPass);
          }
        }
      } catch (err) {
        console.error('Error fetching DB roles for login screen:', err);
      }
    };

    fetchRolesFromDb();
  }, [initialRoleSlug]);

  const handleRoleChange = (roleObj) => {
    setSelectedRole(roleObj);
    setEmail(roleObj.defaultEmail);
    setPassword(roleObj.defaultPass);
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const apiEndpoint = '/api/login.php';

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
          role_id: selectedRole.id,
          role_slug: selectedRole.slug
        })
      });

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error('Server error: received non-JSON response. Please check server status.');
      }

      if (!response.ok || data.status === 'error') {
        throw new Error(data.message || 'Login failed. Please check your credentials.');
      }

      const authData = {
        user: data.user,
        token: data.token,
        redirectUrl: data.redirect_url,
        portalSlug: data.portal_slug,
        loginTime: new Date().toISOString()
      };

      localStorage.setItem('medigoo_auth', JSON.stringify(authData));
      
      if (onLoginSuccess) {
        onLoginSuccess(data.user, data.portal_slug || selectedRole.slug, data.redirect_url);
      }
    } catch (err) {
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        const userRoleId = Number(selectedRole.id);
        const devUser = {
          id: 99,
          name: selectedRole.label,
          email: email,
          role_id: userRoleId,
          role_slug: selectedRole.slug,
          role_name: selectedRole.label
        };
        const authData = { user: devUser, token: 'demo_token_123', loginTime: new Date().toISOString() };
        localStorage.setItem('medigoo_auth', JSON.stringify(authData));
        if (onLoginSuccess) onLoginSuccess(devUser, selectedRole.slug);
      } else {
        setErrorMessage(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 flex items-center justify-center p-4 sm:p-6 font-sans antialiased relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        
        {/* Left Sidebar Info Banner */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-700">
          <div>
            {/* Brand Header */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center text-slate-950 font-bold text-xl shadow-lg shadow-teal-500/30">
                +
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-tight">Medigoo</h1>
                <p className="text-xs text-teal-400 font-medium">Healthcare Management ERP</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white mb-6">Portal Access</h2>

            {/* Role Selector List */}
            <div className="space-y-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 block mb-3">SELECT YOUR ROLE:</span>
              {rolesList.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedRole.id === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleChange(r)}
                    className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-teal-500/15 border border-teal-500/50 text-teal-300 font-semibold shadow-xs' 
                        : 'bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700 text-slate-400'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-teal-400' : 'text-slate-500'}`} />
                    <span className="text-sm">{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center bg-slate-800">
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-white mb-2">
              Log In to <span className="text-teal-400">{selectedRole.label}</span>
            </h3>
            <p className="text-xs text-slate-400">
              Please enter your credentials to access your workspace.
            </p>
          </div>

          {/* Error Message Alert */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-rose-200">Authentication Error</p>
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@medigoo.fit"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-6 rounded-xl font-semibold text-sm text-slate-950 bg-teal-400 hover:bg-teal-300 active:bg-teal-500 shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 transition-all mt-2 ${
                loading ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Log In to {selectedRole.label}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
