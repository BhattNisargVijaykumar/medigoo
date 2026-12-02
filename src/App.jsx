import React, { useState, useEffect, lazy, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login, { ROLES } from './components/auth/Login';

import DashboardOverview from './components/screens/DashboardOverview';
import ClinicManagement from './components/screens/ClinicManagement';
import SubscriptionManagement from './components/screens/SubscriptionManagement';
import TenantManagement from './components/screens/TenantManagement';
import UserManagement from './components/screens/UserManagement';
import RevenueManagement from './components/screens/RevenueManagement';
import FeatureManagement from './components/screens/FeatureManagement';
import SupportCenter from './components/screens/SupportCenter';
import AuditLogs from './components/screens/AuditLogs';
import SystemSettings from './components/screens/SystemSettings';
import NotificationsCenter from './components/screens/NotificationsCenter';
import ReportsAnalytics from './components/screens/ReportsAnalytics';
import RolePermissions from './components/screens/RolePermissions';
import ApiIntegrations from './components/screens/ApiIntegrations';
import SecurityCenter from './components/screens/SecurityCenter';

// Lazy-load Clinic Admin, Reception, Doctor, Pharmacy, and Patient Portals into separate JS/CSS chunks for permission-based loading
const AdminPortal = lazy(() => import('./components/admin/AdminPortal'));
const ReceptionPortal = lazy(() => import('./components/reception/ReceptionPortal'));
const DoctorPortal = lazy(() => import('./components/doctor/DoctorPortal'));
const PharmacyPortal = lazy(() => import('./components/pharmacy/PharmacyPortal'));
const PatientPortal = lazy(() => import('./components/patient/PatientPortal'));

export default function App() {
  // Current Auth Session State
  const [authSession, setAuthSession] = useState(() => {
    try {
      const saved = localStorage.getItem('medigoo_auth');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Dynamic portal mode initial state based directly on user's database role_id
  const [portalMode, setPortalMode] = useState(() => {
    try {
      const saved = localStorage.getItem('medigoo_auth');
      if (saved) {
        const session = JSON.parse(saved);
        if (session && session.user && session.user.role_id) {
          const roleId = Number(session.user.role_id);
          if (roleId === 1) return 'superadmin';
          if (roleId === 2) return 'admin';
          if (roleId === 3) return 'doctor';
          if (roleId === 4) return 'reception';
          if (roleId === 5) return 'patient';
          if (roleId === 6) return 'pharmacy';
        }
      }
    } catch {}

    const path = window.location.pathname;
    const hash = window.location.hash;
    if (path.includes('/patient') || hash.includes('patient')) return 'patient';
    if (path.includes('/pharmacy') || hash.includes('pharmacy')) return 'pharmacy';
    if (path.includes('/doctor') || hash.includes('doctor')) return 'doctor';
    if (path.includes('/reception') || hash.includes('reception')) return 'reception';
    if (path.includes('/admin') || hash.includes('admin')) return 'admin';
    return 'superadmin';
  });

  const [activeScreen, setActiveScreen] = useState('dashboard');

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      if (path.includes('/patient') || hash.includes('patient')) {
        setPortalMode('patient');
      } else if (path.includes('/pharmacy') || hash.includes('pharmacy')) {
        setPortalMode('pharmacy');
      } else if (path.includes('/doctor') || hash.includes('doctor')) {
        setPortalMode('doctor');
      } else if (path.includes('/reception') || hash.includes('reception')) {
        setPortalMode('reception');
      } else if (path.includes('/admin') || hash.includes('admin')) {
        setPortalMode('admin');
      } else {
        setPortalMode('superadmin');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const switchPortal = (mode) => {
    setPortalMode(mode);
    const pathMap = {
      superadmin: '/',
      admin: '/admin',
      reception: '/reception',
      doctor: '/doctor',
      pharmacy: '/pharmacy',
      patient: '/patient'
    };
    window.history.pushState({}, '', pathMap[mode] || '/');
  };

  // Login handler: redirects dynamically based on user's actual database role_id
  const handleLoginSuccess = (user, selectedRoleSlug, serverRedirectUrl) => {
    setAuthSession({ user, token: 'session_token' });
    
    let targetPortal = 'admin';
    if (user && user.role_id) {
      const roleId = Number(user.role_id);
      if (roleId === 1) {
        targetPortal = 'superadmin'; // role_id = 1 -> Super Admin page (/)
      } else if (roleId === 2) {
        targetPortal = 'admin'; // role_id = 2 -> Clinic Admin page (/admin)
      } else if (roleId === 3) {
        targetPortal = 'doctor';
      } else if (roleId === 4) {
        targetPortal = 'reception';
      } else if (roleId === 5) {
        targetPortal = 'patient';
      } else if (roleId === 6) {
        targetPortal = 'pharmacy';
      } else {
        targetPortal = selectedRoleSlug || 'admin';
      }
    } else {
      targetPortal = selectedRoleSlug || 'admin';
    }

    switchPortal(targetPortal);
  };

  const handleLogout = () => {
    localStorage.removeItem('medigoo_auth');
    setAuthSession(null);
  };

  // ENFORCE LOGIN: If no active session, present common Login Screen first
  if (!authSession || !authSession.user) {
    return <Login initialRoleSlug={portalMode} onLoginSuccess={handleLoginSuccess} />;
  }

  const currentUser = authSession.user;
  const currentRoleObj = ROLES.find(r => r.slug === portalMode);
  const requiredRoleId = currentRoleObj ? currentRoleObj.id : (portalMode === 'superadmin' ? 1 : 2);

  // ROLE ID VERIFICATION GUARD:
  // Super Admin (role_id 1) has complete access to Super Admin workspace and all sub-portals
  const isSuperAdmin = Number(currentUser.role_id) === 1;
  const isExactRole = Number(currentUser.role_id) === requiredRoleId;

  if (!isSuperAdmin && !isExactRole) {
    return (
      <div className="h-screen w-screen bg-slate-900 flex items-center justify-center p-6 text-white font-sans">
        <div className="max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-4 font-bold text-xl">
            !
          </div>
          <h2 className="text-xl font-bold mb-2">Access Control Violation</h2>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Your logged-in user account (<strong className="text-white">{currentUser.email}</strong>) does not have access rights to this portal.
          </p>
          <div className="flex gap-3 justify-center mt-4">
            <button
              onClick={() => {
                const userRoleId = Number(currentUser.role_id);
                if (userRoleId === 1) switchPortal('superadmin');
                else if (userRoleId === 2) switchPortal('admin');
                else if (userRoleId === 3) switchPortal('doctor');
                else if (userRoleId === 4) switchPortal('reception');
                else if (userRoleId === 5) switchPortal('patient');
                else if (userRoleId === 6) switchPortal('pharmacy');
                else switchPortal('admin');
              }}
              className="px-4 py-2 bg-teal-400 text-slate-950 font-semibold rounded-xl text-xs hover:bg-teal-300 transition-colors"
            >
              Go to My Workspace
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs hover:bg-slate-600 transition-colors"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const LoadingFallback = ({ name }) => (
    <div className="h-screen w-screen flex items-center justify-center bg-slate-900 text-white font-sans text-sm">
      <div className="flex items-center gap-3 bg-slate-800 px-6 py-4 rounded-xl border border-slate-700 shadow-xl">
        <div className="w-5 h-5 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
        <span>Loading {name} Module...</span>
      </div>
    </div>
  );

  if (portalMode === 'patient') {
    return (
      <Suspense fallback={<LoadingFallback name="Patient Portal (/patient)" />}>
        <PatientPortal switchToSuperAdmin={() => switchPortal('superadmin')} currentUser={currentUser} onLogout={handleLogout} />
      </Suspense>
    );
  }

  if (portalMode === 'admin') {
    return (
      <Suspense fallback={<LoadingFallback name="Clinic Admin Portal (/admin)" />}>
        <AdminPortal switchToSuperAdmin={() => switchPortal('superadmin')} currentUser={currentUser} onLogout={handleLogout} />
      </Suspense>
    );
  }

  if (portalMode === 'reception') {
    return (
      <Suspense fallback={<LoadingFallback name="Reception Desk Portal (/reception)" />}>
        <ReceptionPortal switchToSuperAdmin={() => switchPortal('superadmin')} currentUser={currentUser} onLogout={handleLogout} />
      </Suspense>
    );
  }

  if (portalMode === 'doctor') {
    return (
      <Suspense fallback={<LoadingFallback name="Doctor View Portal (/doctor)" />}>
        <DoctorPortal switchToSuperAdmin={() => switchPortal('superadmin')} currentUser={currentUser} onLogout={handleLogout} />
      </Suspense>
    );
  }

  if (portalMode === 'pharmacy') {
    return (
      <Suspense fallback={<LoadingFallback name="Pharmacy Module Portal (/pharmacy)" />}>
        <PharmacyPortal switchToSuperAdmin={() => switchPortal('superadmin')} currentUser={currentUser} onLogout={handleLogout} />
      </Suspense>
    );
  }

  const renderSuperAdminScreen = () => {
    switch (activeScreen) {
      case 'dashboard': return <DashboardOverview />;
      case 'clinics': return <ClinicManagement />;
      case 'subscriptions': return <SubscriptionManagement />;
      case 'users': return <UserManagement />;
      case 'revenue': return <RevenueManagement />;
      case 'support': return <SupportCenter />;
      case 'settings': return <SystemSettings />;
      case 'reports': return <ReportsAnalytics />;
      case 'roles': return <RolePermissions />;
      default: return <DashboardOverview />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 font-sans antialiased overflow-hidden">
      <Sidebar activeScreen={activeScreen} setActiveScreen={setActiveScreen} />

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <Header 
          activeScreen={activeScreen} 
          setActiveScreen={setActiveScreen} 
          currentUser={currentUser} 
          onLogout={handleLogout} 
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {renderSuperAdminScreen()}
          </div>
        </main>
      </div>
    </div>
  );
}
