import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Bell, Calendar } from 'lucide-react';
import { usePatientStore } from '@/stores/patientStore';
import { useToast } from '@/hooks/use-toast';
import type { Patient } from '@/types';

interface AddReminderDialogProps {
  patient: Patient;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const REMINDER_TYPES = [
  'Vaccination',
  'ANC Checkup',
  'PNC Checkup',
  'Growth Monitoring',
  'Medicine Refill',
  'Lab Test',
  'Doctor Visit',
  'Health Screening',
  'Other'
];

const PRIORITY_LEVELS = [
  { value: 'low', label: 'Low', color: 'text-green-600' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
  { value: 'high', label: 'High', color: 'text-red-600' }
];

export function AddReminderDialog({ patient, open, onOpenChange }: AddReminderDialogProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    reminderType: '',
    customType: '',
    dueDate: '',
    priority: 'medium'
  });

  const addReminder = usePatientStore((state) => state.addReminder);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const title = formData.reminderType === 'Other' ? formData.customType : formData.title || formData.reminderType;
    
    if (!title || !formData.dueDate) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    addReminder({
      patientId: patient.id,
      title,
      description: formData.description,
      dueDate: formData.dueDate,
      priority: formData.priority as 'low' | 'medium' | 'high',
      isCompleted: false,
      createdAt: new Date().toISOString()
    });

    toast({
      title: "Reminder Added",
      description: `Reminder "${title}" scheduled for ${new Date(formData.dueDate).toLocaleDateString('en-IN')}`,
      variant: "default"
    });

    // Reset form
    setFormData({
      title: '',
      description: '',
      reminderType: '',
      customType: '',
      dueDate: '',
      priority: 'medium'
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Schedule Reminder
          </DialogTitle>
          <DialogDescription>
            Create a healthcare reminder for {patient.name} (ID: {patient.id})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="reminderType">Reminder Type *</Label>
              <Select
                value={formData.reminderType}
                onValueChange={(value) => setFormData(prev => ({ ...prev, reminderType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select reminder type" />
                </SelectTrigger>
                <SelectContent>
                  {REMINDER_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_LEVELS.map((priority) => (
                    <SelectItem key={priority.value} value={priority.value}>
                      <span className={priority.color}>{priority.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {formData.reminderType === 'Other' ? (
            <div className="space-y-2">
              <Label htmlFor="customType">Custom Reminder Title *</Label>
              <Input
                id="customType"
                value={formData.customType}
                onChange={(e) => setFormData(prev => ({ ...prev, customType: e.target.value }))}
                placeholder="Enter custom reminder title"
                required
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="title">Reminder Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder={formData.reminderType ? `${formData.reminderType} for ${patient.name}` : "Enter reminder title"}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="dueDate">Due Date *</Label>
            <Input
              id="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Add any additional details about this reminder"
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="healthcare">
              Schedule Reminder
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}