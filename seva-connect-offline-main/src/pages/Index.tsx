import { useState } from 'react';
import { RoleSelection } from '@/components/RoleSelection';
import { LoginForm } from '@/components/LoginForm';
import { Dashboard } from '@/components/Dashboard';
import { useAuthStore } from '@/stores/authStore';

type AppState = 'role-selection' | 'login' | 'dashboard';

const Index = () => {
  const [appState, setAppState] = useState<AppState>('role-selection');
  const [selectedRole, setSelectedRole] = useState<'asha' | 'phc' | null>(null);
  const { isAuthenticated, user } = useAuthStore();

  const getBackgroundClass = () => {
    if (user?.role === 'general') {
      return 'min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100';
    } else if (user?.role === 'asha' || user?.role === 'phc') {
      return 'min-h-screen bg-gradient-to-br from-healthcare/5 via-background to-healthcare-secondary/10';
    }
    return 'min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5';
  };

  // Auto-navigate to dashboard if already authenticated
  if (isAuthenticated && appState !== 'dashboard') {
    setAppState('dashboard');
  }

  const handleRoleSelect = (role: 'general' | 'asha' | 'phc') => {
    if (role === 'general') {
      // For general users, go directly to search/dashboard
      setAppState('dashboard');
    } else {
      // For healthcare workers, show login
      setSelectedRole(role as 'asha' | 'phc');
      setAppState('login');
    }
  };

  const handleLoginSuccess = () => {
    setAppState('dashboard');
  };

  const handleBackToRoleSelection = () => {
    setAppState('role-selection');
    setSelectedRole(null);
  };

  if (appState === 'role-selection') {
    return (
      <div className={getBackgroundClass()}>
        <div className="container mx-auto px-4 py-8">
          <RoleSelection onRoleSelect={handleRoleSelect} />
        </div>
      </div>
    );
  }

  if (appState === 'login' && selectedRole) {
    return (
      <div className={getBackgroundClass()}>
        <div className="container mx-auto px-4 py-8">
          <LoginForm
            role={selectedRole}
            onBack={handleBackToRoleSelection}
            onLoginSuccess={handleLoginSuccess}
          />
        </div>
      </div>
    );
  }

  if (appState === 'dashboard') {
    return (
      <div className={getBackgroundClass()}>
        <div className="container mx-auto px-4 py-8">
          <Dashboard />
        </div>
      </div>
    );
  }

  return (
    <div className={getBackgroundClass()}>
      <div className="container mx-auto px-4 py-8">
        <RoleSelection onRoleSelect={handleRoleSelect} />
      </div>
    </div>
  );
};

export default Index;
