import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, UserCheck, Stethoscope } from 'lucide-react';
import generalUserBg from '@/assets/general-user-bg.jpg';

interface RoleSelectionProps {
  onRoleSelect: (role: 'general' | 'asha' | 'phc') => void;
}

export function RoleSelection({ onRoleSelect }: RoleSelectionProps) {
  const [selectedRole, setSelectedRole] = useState<'general' | 'asha' | 'phc' | null>(null);

  const roles = [
    {
      id: 'general' as const,
      title: 'General User',
      description: 'View your health records and vaccination status',
      icon: Users,
      color: 'bg-primary'
    },
    {
      id: 'asha' as const,
      title: 'ASHA Worker',
      description: 'Community health worker portal',
      icon: UserCheck,
      color: 'bg-secondary'
    },
    {
      id: 'phc' as const,
      title: 'PHC Staff',
      description: 'Primary Health Center staff portal',
      icon: Stethoscope,
      color: 'bg-accent'
    }
  ];

  return (
    <div 
      className="min-h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center p-4"
      style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.5)), url(${generalUserBg})` }}
    >
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            HealthCare Portal
          </h1>
          <p className="text-xl text-white/90">
            Digital Health Records for Rural India
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-1">
          {roles.map((role) => {
            const IconComponent = role.icon;
            return (
              <Card 
                key={role.id}
                className={`cursor-pointer transition-all duration-300 hover:scale-105 backdrop-blur-sm bg-white/90 border-2 ${
                  selectedRole === role.id ? 'border-primary ring-4 ring-primary/20' : 'border-white/20'
                }`}
                onClick={() => setSelectedRole(role.id)}
              >
                <CardHeader className="text-center">
                  <div className={`w-16 h-16 ${role.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <IconComponent className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">{role.title}</CardTitle>
                  <CardDescription className="text-lg">
                    {role.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <Button
                    variant="healthcare"
                    size="lg"
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRoleSelect(role.id);
                    }}
                  >
                    Continue as {role.title}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 text-center text-white/80">
          <p className="text-sm">
            Offline-first healthcare records | Voice input support | Multi-language
          </p>
        </div>
      </div>
    </div>
  );
}