import { Link } from 'react-router-dom';
import { usePatientStore } from '@/stores/patientStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, CalendarCheck, Bell, FileText, Plus } from 'lucide-react';

const Dashboard = () => {
  const { patients, visits } = usePatientStore();

  const today = new Date().toISOString().split('T')[0];
  const todayVisits = visits.filter((v) => v.date === today);
  const followUps = visits.filter((v) => v.followUpDate && v.followUpDate >= today);
  const recentVisits = [...visits].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const stats = [
    { label: 'Total Patients', value: patients.length, icon: Users, color: 'bg-primary/10 text-primary' },
    { label: "Today's Visits", value: todayVisits.length, icon: CalendarCheck, color: 'bg-success/10 text-success' },
    { label: 'Follow-ups Due', value: followUps.length, icon: Bell, color: 'bg-warning/10 text-warning' },
    { label: 'Total Case Papers', value: visits.length, icon: FileText, color: 'bg-secondary/10 text-secondary' },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your practice</p>
        </div>
        <Button asChild>
          <Link to="/patients/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Patient
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.color}`}>
                <s.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Visits */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Visits</CardTitle>
          </CardHeader>
          <CardContent>
            {recentVisits.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No visits recorded yet</p>
            ) : (
              <div className="space-y-3">
                {recentVisits.map((v) => {
                  const patient = patients.find((p) => p.id === v.patientId);
                  return (
                    <Link
                      key={v.id}
                      to={`/patients/${v.patientId}`}
                      className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-muted"
                    >
                      <div>
                        <p className="font-medium text-foreground">{patient?.name || 'Unknown'}</p>
                        <p className="text-sm text-muted-foreground">{v.diagnosis}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">{v.date}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Follow-up Reminders */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Follow-up Reminders</CardTitle>
          </CardHeader>
          <CardContent>
            {followUps.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No follow-ups scheduled</p>
            ) : (
              <div className="space-y-3">
                {followUps.map((v) => {
                  const patient = patients.find((p) => p.id === v.patientId);
                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-lg border border-border p-3"
                    >
                      <div>
                        <p className="font-medium text-foreground">{patient?.name || 'Unknown'}</p>
                        <p className="text-sm text-muted-foreground">{v.complaint}</p>
                      </div>
                      <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
                        {v.followUpDate}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
