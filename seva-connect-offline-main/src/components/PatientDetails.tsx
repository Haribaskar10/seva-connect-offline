import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ArrowLeft, User, Phone, MapPin, Calendar, Heart, AlertCircle, Syringe, Bell, Edit, Trash2 } from 'lucide-react';
import { usePatientStore } from '@/stores/patientStore';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/hooks/use-toast';
import { EditPatientDialog } from '@/components/EditPatientDialog';
import { AddVaccinationDialog } from '@/components/AddVaccinationDialog';
import { AddReminderDialog } from '@/components/AddReminderDialog';
import type { Patient } from '@/types';

interface PatientDetailsProps {
  patient: Patient;
  onBack: () => void;
}

export function PatientDetails({ patient, onBack }: PatientDetailsProps) {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [vaccinationDialogOpen, setVaccinationDialogOpen] = useState(false);
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false);
  const getPatientVaccinations = usePatientStore((state) => state.getPatientVaccinations);
  const getPatientReminders = usePatientStore((state) => state.getPatientReminders);
  const deletePatient = usePatientStore((state) => state.deletePatient);
  const user = useAuthStore((state) => state.user);
  const isHealthWorker = user?.role === 'asha' || user?.role === 'phc';
  const { toast } = useToast();
  
  const vaccinations = getPatientVaccinations(patient.id);
  const reminders = getPatientReminders(patient.id);
  const pendingReminders = reminders.filter(r => !r.isCompleted);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getGenderIcon = (gender: string) => {
    return <User className="h-4 w-4" />;
  };

  const handleDeletePatient = () => {
    deletePatient(patient.id);
    toast({
      title: "Patient Deleted",
      description: "Patient record has been permanently deleted.",
      variant: "destructive"
    });
    onBack();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Search
        </Button>
      </div>

      {/* Patient Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{patient.name}</CardTitle>
              <CardDescription className="text-lg mt-1">
                Patient ID: <Badge variant="secondary" className="ml-2">{patient.id}</Badge>
              </CardDescription>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                Registered: {formatDate(patient.registeredAt)}
              </p>
              <p className="text-sm text-muted-foreground">
                Last Updated: {formatDate(patient.lastUpdated)}
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              {getGenderIcon(patient.gender)}
              <span className="font-medium">Age:</span>
              <span>{patient.age} years, {patient.gender}</span>
            </div>
            
            {patient.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span className="font-medium">Phone:</span>
                <span>{patient.phone}</span>
              </div>
            )}

            {patient.aadharNumber && (
              <div className="flex items-center gap-2">
                <span className="font-medium">Aadhar:</span>
                <span>{patient.aadharNumber}</span>
                {patient.aadharVerified && (
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    ✓ Verified
                  </Badge>
                )}
              </div>
            )}

            {patient.village && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span className="font-medium">Phone:</span>
                <span>{patient.phone}</span>
              </div>
            )}
            
            {patient.village && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span className="font-medium">Village:</span>
                <span>{patient.village}</span>
              </div>
            )}

            {patient.guardianName && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="font-medium">Guardian:</span>
                <span>{patient.guardianName}</span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4" />
              <span className="font-medium">Address:</span>
            </div>
            <p className="text-sm bg-muted p-3 rounded-md">{patient.address}</p>
          </div>
        </CardContent>
      </Card>

      {/* Medical Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Medical Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patient.bloodGroup && (
              <div>
                <span className="font-medium">Blood Group:</span>
                <Badge variant="outline" className="ml-2">{patient.bloodGroup}</Badge>
              </div>
            )}

            {patient.allergies && patient.allergies.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="h-4 w-4 text-warning" />
                  <span className="font-medium">Allergies:</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {patient.allergies.map((allergy, index) => (
                    <Badge key={index} variant="destructive" className="text-xs">
                      {allergy}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {patient.medicalHistory && (
            <div>
              <span className="font-medium">Medical History:</span>
              <p className="text-sm bg-muted p-3 rounded-md mt-2">{patient.medicalHistory}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vaccination Records */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Syringe className="h-5 w-5" />
            Vaccination Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          {vaccinations.length > 0 ? (
            <div className="space-y-3">
              {vaccinations.map((vaccination) => (
                <div key={vaccination.id} className="flex items-center justify-between p-3 bg-muted rounded-md">
                  <div>
                    <p className="font-medium">{vaccination.vaccineName}</p>
                    <p className="text-sm text-muted-foreground">
                      Dose {vaccination.doseNumber} • {formatDate(vaccination.administeredDate)}
                    </p>
                  </div>
                  {vaccination.nextDueDate && (
                    <Badge variant="outline">
                      Next: {formatDate(vaccination.nextDueDate)}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">No vaccination records available</p>
          )}
        </CardContent>
      </Card>

      {/* Pending Reminders */}
      {pendingReminders.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-warning" />
              Pending Reminders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingReminders.map((reminder) => (
                <div key={reminder.id} className="flex items-center justify-between p-3 bg-warning/10 border border-warning/20 rounded-md">
                  <div>
                    <p className="font-medium">{reminder.title}</p>
                    <p className="text-sm text-muted-foreground">{reminder.description}</p>
                  </div>
                  <Badge variant="destructive">
                    Due: {formatDate(reminder.dueDate)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions for Health Workers */}
      {isHealthWorker && (
        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 flex-wrap">
              <Button 
                variant="healthcare"
                onClick={() => setVaccinationDialogOpen(true)}
                className="flex items-center gap-2"
              >
                <Syringe className="h-4 w-4" />
                Add Vaccination Record
              </Button>
              <Button 
                variant="secondary"
                onClick={() => setReminderDialogOpen(true)}
                className="flex items-center gap-2"
              >
                <Bell className="h-4 w-4" />
                Schedule Reminder
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setEditDialogOpen(true)}
                className="flex items-center gap-2"
              >
                <Edit className="h-4 w-4" />
                Edit Patient
              </Button>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="flex items-center gap-2">
                    <Trash2 className="h-4 w-4" />
                    Delete Patient
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Patient Record</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete {patient.name}'s record? This action cannot be undone and will remove all associated vaccination records and reminders.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeletePatient} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete Patient
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      )}

      <EditPatientDialog 
        patient={patient}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />

      <AddVaccinationDialog
        patient={patient}
        open={vaccinationDialogOpen}
        onOpenChange={setVaccinationDialogOpen}
      />

      <AddReminderDialog
        patient={patient}
        open={reminderDialogOpen}
        onOpenChange={setReminderDialogOpen}
      />
    </div>
  );
}