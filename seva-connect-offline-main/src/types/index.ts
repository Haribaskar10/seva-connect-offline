export interface User {
  id: string;
  name: string;
  role: 'general' | 'asha' | 'phc';
  phone?: string;
  email?: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone?: string;
  aadharNumber?: string;
  aadharVerified?: boolean;
  address: string;
  village?: string;
  guardianName?: string;
  bloodGroup?: string;
  allergies?: string[];
  medicalHistory?: string;
  registeredBy: string;
  registeredAt: string;
  lastUpdated: string;
}

export interface VaccinationRecord {
  id: string;
  patientId: string;
  vaccineName: string;
  doseNumber: number;
  administeredDate: string;
  nextDueDate?: string;
  administeredBy: string;
  batchNumber?: string;
  notes?: string;
}

export interface Reminder {
  id: string;
  patientId: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  isCompleted: boolean;
  createdAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  role: 'general' | 'asha' | 'phc' | null;
}