import { useAuthStore } from '@/stores/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Settings = () => {
  const { doctor } = useAuthStore();

  return (
    <div className="animate-fade-in mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your account settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={doctor?.name || ''} readOnly />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={doctor?.email || ''} readOnly />
          </div>
          <div className="space-y-2">
            <Label>Clinic</Label>
            <Input value={doctor?.clinic || ''} readOnly />
          </div>
          <p className="text-xs text-muted-foreground">
            Profile editing will be available when connected to a backend.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Application Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>Version: 1.0.0</p>
          <p>Built with React + TypeScript + Tailwind CSS</p>
          <p>Handwriting: Fabric.js | State: Zustand</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;
