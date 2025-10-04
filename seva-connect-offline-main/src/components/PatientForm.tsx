import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { VoiceInput } from './VoiceInput';
import { usePatientStore } from '@/stores/patientStore';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/hooks/use-toast';
import type { Patient } from '@/types';

interface PatientFormProps {
  onSuccess: (patientId: string) => void;
  onCancel: () => void;
}

export function PatientForm({ onSuccess, onCancel }: PatientFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    phone: '',
    aadharNumber: '',
    address: '',
    village: '',
    guardianName: '',
    bloodGroup: '',
    allergies: '',
    medicalHistory: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [aadharVerified, setAadharVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const addPatient = usePatientStore((state) => state.addPatient);
  const user = useAuthStore((state) => state.user);

  const handleVoiceInput = (field: string, text: string) => {
    setFormData(prev => ({ ...prev, [field]: text }));
  };

  const handleSendOtp = async () => {
    if (formData.aadharNumber.length !== 12) {
      toast({
        title: "Invalid Aadhar Number",
        description: "Aadhar number must be 12 digits",
        variant: "destructive",
      });
      return;
    }

    setSendingOtp(true);
    
    // Simulate SMS sending (in production, this would call an API)
    setTimeout(() => {
      setOtpSent(true);
      setSendingOtp(false);
      toast({
        title: "OTP Sent",
        description: "Verification code sent to Aadhar-linked mobile number",
        variant: "default",
      });
      // For demo purposes, show the OTP in console
      console.log("Demo OTP: 123456");
    }, 1500);
  };

  const handleVerifyOtp = () => {
    // Mock verification (in production, verify against server)
    if (otp === '123456' || otp.length === 6) {
      setAadharVerified(true);
      toast({
        title: "Aadhar Verified",
        description: "Aadhar number verified successfully",
        variant: "default",
      });
    } else {
      toast({
        title: "Invalid OTP",
        description: "Please enter the correct verification code",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);

    try {
      const patientData: Omit<Patient, 'id' | 'registeredAt' | 'lastUpdated'> = {
        name: formData.name,
        age: parseInt(formData.age),
        gender: formData.gender as 'male' | 'female' | 'other',
        phone: formData.phone || undefined,
        aadharNumber: formData.aadharNumber || undefined,
        aadharVerified: aadharVerified,
        address: formData.address,
        village: formData.village || undefined,
        guardianName: formData.guardianName || undefined,
        bloodGroup: formData.bloodGroup || undefined,
        allergies: formData.allergies ? formData.allergies.split(',').map(a => a.trim()) : undefined,
        medicalHistory: formData.medicalHistory || undefined,
        registeredBy: user.id
      };

      const patientId = addPatient(patientData);
      
      toast({
        title: "Patient Registered Successfully",
        description: `Patient ID: ${patientId}`,
        variant: "default",
      });

      onSuccess(patientId);
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: "Could not register patient. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Register New Patient</CardTitle>
        <CardDescription>
          Fill in patient details. Use voice input for easier data entry.
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Personal Information</h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <div className="flex gap-2">
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter patient's full name"
                    required
                  />
                  <VoiceInput
                    onTranscript={(text) => handleVoiceInput('name', text)}
                    placeholder="Say patient name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                  placeholder="Age in years"
                  min="0"
                  max="120"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <Select onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="10-digit mobile number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="aadhar">Aadhar Number</Label>
                <Input
                  id="aadhar"
                  type="text"
                  value={formData.aadharNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 12);
                    setFormData(prev => ({ ...prev, aadharNumber: value }));
                    setOtpSent(false);
                    setAadharVerified(false);
                    setOtp('');
                  }}
                  placeholder="12-digit Aadhar number"
                  maxLength={12}
                />
              </div>
            </div>

            {formData.aadharNumber.length === 12 && !aadharVerified && (
              <div className="space-y-3 p-4 border rounded-lg bg-muted/50">
                <div className="flex items-center justify-between">
                  <Label>Verify Aadhar</Label>
                  {aadharVerified && (
                    <span className="text-sm text-green-600 font-medium">✓ Verified</span>
                  )}
                </div>
                
                {!otpSent ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendOtp}
                    disabled={sendingOtp}
                    className="w-full"
                  >
                    {sendingOtp ? 'Sending...' : 'Send OTP to Aadhar-linked Mobile'}
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="otp">Enter OTP</Label>
                      <Input
                        id="otp"
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="6-digit OTP"
                        maxLength={6}
                      />
                      <p className="text-xs text-muted-foreground">
                        Demo: Use OTP 123456 for testing
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleSendOtp}
                        disabled={sendingOtp}
                        className="flex-1"
                      >
                        Resend OTP
                      </Button>
                      <Button
                        type="button"
                        variant="healthcare"
                        onClick={handleVerifyOtp}
                        disabled={otp.length !== 6}
                        className="flex-1"
                      >
                        Verify
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">

              <div className="space-y-2">
                <Label htmlFor="village">Village</Label>
                <div className="flex gap-2">
                  <Input
                    id="village"
                    value={formData.village}
                    onChange={(e) => setFormData(prev => ({ ...prev, village: e.target.value }))}
                    placeholder="Village name"
                  />
                  <VoiceInput
                    onTranscript={(text) => handleVoiceInput('village', text)}
                    placeholder="Say village name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="guardianName">Guardian Name</Label>
                <div className="flex gap-2">
                  <Input
                    id="guardianName"
                    value={formData.guardianName}
                    onChange={(e) => setFormData(prev => ({ ...prev, guardianName: e.target.value }))}
                    placeholder="Parent/Guardian name"
                  />
                  <VoiceInput
                    onTranscript={(text) => handleVoiceInput('guardianName', text)}
                    placeholder="Say guardian name"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <div className="flex gap-2">
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Complete address"
                  rows={3}
                  required
                />
                <VoiceInput
                  onTranscript={(text) => handleVoiceInput('address', text)}
                  placeholder="Say address"
                />
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Medical Information</h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="bloodGroup">Blood Group</Label>
                <Select onValueChange={(value) => setFormData(prev => ({ ...prev, bloodGroup: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A+">A+</SelectItem>
                    <SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem>
                    <SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem>
                    <SelectItem value="AB-">AB-</SelectItem>
                    <SelectItem value="O+">O+</SelectItem>
                    <SelectItem value="O-">O-</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="allergies">Allergies</Label>
                <div className="flex gap-2">
                  <Input
                    id="allergies"
                    value={formData.allergies}
                    onChange={(e) => setFormData(prev => ({ ...prev, allergies: e.target.value }))}
                    placeholder="Comma-separated allergies"
                  />
                  <VoiceInput
                    onTranscript={(text) => handleVoiceInput('allergies', text)}
                    placeholder="Say allergies"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="medicalHistory">Medical History</Label>
              <div className="flex gap-2">
                <Textarea
                  id="medicalHistory"
                  value={formData.medicalHistory}
                  onChange={(e) => setFormData(prev => ({ ...prev, medicalHistory: e.target.value }))}
                  placeholder="Previous medical conditions, surgeries, etc."
                  rows={3}
                />
                <VoiceInput
                  onTranscript={(text) => handleVoiceInput('medicalHistory', text)}
                  placeholder="Say medical history"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="healthcare"
              disabled={isSubmitting || !formData.name || !formData.age || !formData.gender || !formData.address}
              className="flex-1"
            >
              {isSubmitting ? 'Registering...' : 'Register Patient'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}