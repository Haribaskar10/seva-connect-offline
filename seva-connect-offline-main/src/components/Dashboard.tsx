import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  UserPlus, 
  Search, 
  Bell, 
  Syringe, 
  Heart, 
  LogOut,
  Calendar,
  AlertCircle,
  Activity
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { usePatientStore } from '@/stores/patientStore';
import { PatientForm } from './PatientForm';
import { PatientSearch } from './PatientSearch';
import { PatientDetails } from './PatientDetails';
import type { Patient } from '@/types';

type DashboardView = 'home' | 'register' | 'search' | 'patient-details';

export function Dashboard() {
  const [currentView, setCurrentView] = useState<DashboardView>('home');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  const { user, role, logout } = useAuthStore();
  const { patients, getPendingReminders } = usePatientStore();
  
  const pendingReminders = getPendingReminders();
  const totalPatients = patients.length;
  const recentPatients = patients.slice(-5).reverse();

  const handleLogout = () => {
    logout();
    setCurrentView('home');
  };

  const handlePatientRegistered = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      setSelectedPatient(patient);
      setCurrentView('patient-details');
    }
  };

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    setCurrentView('patient-details');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedPatient(null);
  };

  const isHealthWorker = role === 'asha' || role === 'phc';
  const isGeneralUser = role === 'general';

  // Render different views
  if (currentView === 'register' && isHealthWorker) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto">
          <PatientForm
            onSuccess={handlePatientRegistered}
            onCancel={handleBackToHome}
          />
        </div>
      </div>
    );
  }

  if (currentView === 'search') {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" onClick={handleBackToHome}>
              ← Back to Dashboard
            </Button>
            <h1 className="text-2xl font-bold">Patient Search</h1>
          </div>
          <PatientSearch onPatientSelect={handlePatientSelect} />
        </div>
      </div>
    );
  }

  if (currentView === 'patient-details' && selectedPatient) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto">
          <PatientDetails
            patient={selectedPatient}
            onBack={() => setCurrentView('search')}
          />
        </div>
      </div>
    );
  }

  // Main Dashboard View
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                HealthCare Portal
              </h1>
              <p className="text-muted-foreground">
                {isHealthWorker ? `${role?.toUpperCase()} Worker Dashboard` : 'Patient Portal'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="font-medium">{user?.name}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
              <Button variant="ghost" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Patients</p>
                  <p className="text-3xl font-bold">{totalPatients}</p>
                </div>
                <Users className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Reminders</p>
                  <p className="text-3xl font-bold">{pendingReminders.length}</p>
                </div>
                <Bell className="h-8 w-8 text-warning" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Offline Status</p>
                  <p className="text-lg font-bold text-success">Active</p>
                </div>
                <Activity className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Today's Date</p>
                  <p className="text-lg font-bold">{new Date().toLocaleDateString('en-IN')}</p>
                </div>
                <Calendar className="h-8 w-8 text-info" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {isHealthWorker && (
            <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentView('register')}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-primary" />
                  Register New Patient
                </CardTitle>
                <CardDescription>
                  Add a new patient to the system with voice input support
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="healthcare" className="w-full">
                  Start Registration
                </Button>
              </CardContent>
            </Card>
          )}

          <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setCurrentView('search')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-secondary" />
                Search Patients
              </CardTitle>
              <CardDescription>
                Find patients by ID, name, phone, or village
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary" className="w-full">
                Search Now
              </Button>
            </CardContent>
          </Card>

          {pendingReminders.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-warning" />
                  Urgent Reminders
                </CardTitle>
                <CardDescription>
                  {pendingReminders.length} reminders need attention
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="warning" className="w-full">
                  View Reminders
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Patients */}
        {recentPatients.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Patients</CardTitle>
              <CardDescription>
                Recently registered patients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentPatients.map((patient) => (
                  <div 
                    key={patient.id} 
                    className="flex items-center justify-between p-3 bg-muted rounded-md cursor-pointer hover:bg-muted/80 transition-colors"
                    onClick={() => handlePatientSelect(patient)}
                  >
                    <div>
                      <p className="font-medium">{patient.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {patient.age} years • {patient.village || 'Unknown village'}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary">{patient.id}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(patient.registeredAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Offline Mode Status */}
        <Card className="mt-6 border-success/20 bg-success/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-success" />
              <div>
                <p className="font-medium text-success">Offline Mode Active</p>
                <p className="text-sm text-muted-foreground">
                  Data is being stored locally and will sync when internet connection is restored.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}