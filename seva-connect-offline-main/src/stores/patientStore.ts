import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Patient, VaccinationRecord, Reminder } from '../types';

interface PatientStore {
  patients: Patient[];
  vaccinations: VaccinationRecord[];
  reminders: Reminder[];
  
  addPatient: (patient: Omit<Patient, 'id' | 'registeredAt' | 'lastUpdated'>) => string;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  deletePatient: (id: string) => void;
  getPatient: (id: string) => Patient | undefined;
  searchPatients: (query: string) => Patient[];
  
  addVaccination: (vaccination: Omit<VaccinationRecord, 'id'>) => void;
  getPatientVaccinations: (patientId: string) => VaccinationRecord[];
  
  addReminder: (reminder: Omit<Reminder, 'id'>) => void;
  getPatientReminders: (patientId: string) => Reminder[];
  getPendingReminders: () => Reminder[];
  markReminderCompleted: (id: string) => void;
  
  generatePatientId: () => string;
}

export const usePatientStore = create<PatientStore>()(
  persist(
    (set, get) => ({
      patients: [],
      vaccinations: [],
      reminders: [],

      generatePatientId: () => {
        const timestamp = Date.now().toString();
        const random = Math.random().toString(36).substr(2, 4).toUpperCase();
        return `PAT${timestamp.slice(-6)}${random}`;
      },

      addPatient: (patientData) => {
        const id = get().generatePatientId();
        const now = new Date().toISOString();
        
        const patient: Patient = {
          ...patientData,
          id,
          registeredAt: now,
          lastUpdated: now
        };

        set((state) => ({
          patients: [...state.patients, patient]
        }));

        return id;
      },

      updatePatient: (id, updates) => {
        set((state) => ({
          patients: state.patients.map(patient =>
            patient.id === id
              ? { ...patient, ...updates, lastUpdated: new Date().toISOString() }
              : patient
          )
        }));
      },

      deletePatient: (id) => {
        set((state) => ({
          patients: state.patients.filter(patient => patient.id !== id),
          vaccinations: state.vaccinations.filter(vac => vac.patientId !== id),
          reminders: state.reminders.filter(rem => rem.patientId !== id)
        }));
      },

      getPatient: (id) => {
        return get().patients.find(patient => patient.id === id);
      },

      searchPatients: (query) => {
        const { patients } = get();
        const searchTerm = query.toLowerCase().trim();
        
        if (!searchTerm) return patients;
        
        return patients.filter(patient =>
          patient.id.toLowerCase().includes(searchTerm) ||
          patient.name.toLowerCase().includes(searchTerm) ||
          patient.phone?.includes(searchTerm) ||
          patient.village?.toLowerCase().includes(searchTerm)
        );
      },

      addVaccination: (vaccinationData) => {
        const vaccination: VaccinationRecord = {
          ...vaccinationData,
          id: `VAC${Date.now()}${Math.random().toString(36).substr(2, 4)}`
        };

        set((state) => ({
          vaccinations: [...state.vaccinations, vaccination]
        }));
      },

      getPatientVaccinations: (patientId) => {
        return get().vaccinations.filter(vac => vac.patientId === patientId);
      },

      addReminder: (reminderData) => {
        const reminder: Reminder = {
          ...reminderData,
          id: `REM${Date.now()}${Math.random().toString(36).substr(2, 4)}`
        };

        set((state) => ({
          reminders: [...state.reminders, reminder]
        }));
      },

      getPatientReminders: (patientId) => {
        return get().reminders.filter(rem => rem.patientId === patientId);
      },

      getPendingReminders: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().reminders.filter(rem => 
          !rem.isCompleted && rem.dueDate <= today
        );
      },

      markReminderCompleted: (id) => {
        set((state) => ({
          reminders: state.reminders.map(reminder =>
            reminder.id === id ? { ...reminder, isCompleted: true } : reminder
          )
        }));
      }
    }),
    {
      name: 'patient-store'
    }
  )
);