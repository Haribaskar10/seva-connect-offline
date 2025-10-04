import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, User, Phone, MapPin, Calendar, FileText } from 'lucide-react';
import { usePatientStore } from '@/stores/patientStore';
import type { Patient } from '@/types';

interface PatientSearchProps {
  onPatientSelect: (patient: Patient) => void;
}

export function PatientSearch({ onPatientSelect }: PatientSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const searchPatients = usePatientStore((state) => state.searchPatients);
  const patients = usePatientStore((state) => state.patients);

  useEffect(() => {
    const results = searchPatients(searchQuery);
    setSearchResults(results);
  }, [searchQuery, searchPatients, patients]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Patients
          </CardTitle>
          <CardDescription>
            Search by Patient ID, Name, Phone Number, or Village
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Enter Patient ID, Name, Phone, or Village..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {searchResults.length > 0 ? (
          searchResults.map((patient) => (
            <Card key={patient.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{patient.name}</h3>
                      <Badge variant="secondary">{patient.id}</Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {patient.age} years, {patient.gender}
                      </div>
                      
                      {patient.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          {patient.phone}
                        </div>
                      )}
                      
                      {patient.village && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {patient.village}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Registered: {formatDate(patient.registeredAt)}
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground truncate">
                      {patient.address}
                    </p>
                  </div>
                  
                  <Button
                    variant="healthcare"
                    size="sm"
                    onClick={() => onPatientSelect(patient)}
                    className="ml-4"
                  >
                    <FileText className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : searchQuery ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No patients found matching "{searchQuery}"</p>
              <p className="text-sm mt-2">Try searching with Patient ID, name, phone number, or village</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Enter search terms to find patients</p>
              <p className="text-sm mt-2">Total registered patients: {patients.length}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}