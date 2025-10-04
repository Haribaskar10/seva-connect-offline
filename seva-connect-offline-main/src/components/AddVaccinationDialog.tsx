import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar, Syringe } from 'lucide-react';
import { usePatientStore } from '@/stores/patientStore';
import { useToast } from '@/hooks/use-toast';
import type { Patient } from '@/types';

interface AddVaccinationDialogProps {
  patient: Patient;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const VACCINE_TYPES = [
  'BCG',
  'OPV',
  'DPT',
  'Hepatitis B',
  'Hib',
  'PCV',
  'Rotavirus',
  'IPV',
  'MMR',
  'Varicella',
  'Typhoid',
  'HPV',
  'TT',
  'Other'
];

export function AddVaccinationDialog({ patient, open, onOpenChange }: AddVaccinationDialogProps) {
  const [formData, setFormData] = useState({
    vaccineName: '',
    customVaccineName: '',
    doseNumber: 1,
    administeredDate: new Date().toISOString().split('T')[0],
    nextDueDate: '',
    batchNumber: '',
    administeredBy: '',
    notes: ''
  });

  const addVaccination = usePatientStore((state) => state.addVaccination);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const vaccineName = formData.vaccineName === 'Other' ? formData.customVaccineName : formData.vaccineName;
    
    if (!vaccineName) {
      toast({
        title: "Error",
        description: "Please select or enter a vaccine name.",
        variant: "destructive"
      });
      return;
    }

    addVaccination({
      patientId: patient.id,
      vaccineName,
      doseNumber: formData.doseNumber,
      administeredDate: formData.administeredDate,
      nextDueDate: formData.nextDueDate || undefined,
      batchNumber: formData.batchNumber || undefined,
      administeredBy: formData.administeredBy || undefined,
      notes: formData.notes || undefined
    });

    toast({
      title: "Vaccination Added",
      description: `${vaccineName} dose ${formData.doseNumber} recorded for ${patient.name}`,
      variant: "default"
    });

    // Reset form
    setFormData({
      vaccineName: '',
      customVaccineName: '',
      doseNumber: 1,
      administeredDate: new Date().toISOString().split('T')[0],
      nextDueDate: '',
      batchNumber: '',
      administeredBy: '',
      notes: ''
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Syringe className="h-5 w-5" />
            Add Vaccination Record
          </DialogTitle>
          <DialogDescription>
            Record vaccination for {patient.name} (ID: {patient.id})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vaccineName">Vaccine Type *</Label>
              <Select
                value={formData.vaccineName}
                onValueChange={(value) => setFormData(prev => ({ ...prev, vaccineName: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select vaccine" />
                </SelectTrigger>
                <SelectContent>
                  {VACCINE_TYPES.map((vaccine) => (
                    <SelectItem key={vaccine} value={vaccine}>
                      {vaccine}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.vaccineName === 'Other' && (
              <div className="space-y-2">
                <Label htmlFor="customVaccineName">Custom Vaccine Name *</Label>
                <Input
                  id="customVaccineName"
                  value={formData.customVaccineName}
                  onChange={(e) => setFormData(prev => ({ ...prev, customVaccineName: e.target.value }))}
                  placeholder="Enter vaccine name"
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="doseNumber">Dose Number *</Label>
              <Input
                id="doseNumber"
                type="number"
                min="1"
                value={formData.doseNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, doseNumber: parseInt(e.target.value) }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="administeredDate">Date Administered *</Label>
              <Input
                id="administeredDate"
                type="date"
                value={formData.administeredDate}
                onChange={(e) => setFormData(prev => ({ ...prev, administeredDate: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nextDueDate">Next Due Date</Label>
              <Input
                id="nextDueDate"
                type="date"
                value={formData.nextDueDate}
                onChange={(e) => setFormData(prev => ({ ...prev, nextDueDate: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="batchNumber">Batch Number</Label>
              <Input
                id="batchNumber"
                value={formData.batchNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, batchNumber: e.target.value }))}
                placeholder="Vaccine batch number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="administeredBy">Administered By</Label>
              <Input
                id="administeredBy"
                value={formData.administeredBy}
                onChange={(e) => setFormData(prev => ({ ...prev, administeredBy: e.target.value }))}
                placeholder="Healthcare worker name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Any additional notes about the vaccination"
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="healthcare">
              Add Vaccination Record
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}