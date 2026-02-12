import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePatientStore, type Visit } from '@/stores/patientStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save, Stethoscope } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type VisitForm = Omit<Visit, 'id'>;

const VisitFormPage = () => {
  const { id: patientId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { patients, addVisit } = usePatientStore();
  const patient = patients.find((p) => p.id === patientId);

  const [form, setForm] = useState<VisitForm>({
    patientId: patientId || '',
    date: new Date().toISOString().split('T')[0],
    complaint: '', symptoms: '', diagnosis: '',
    vitals: { bp: '', pulse: '', temp: '', weight: '', oxygen: '' },
    followUpDate: '', notes: '', prescription: '', labTests: '', treatmentPlan: '',
  });

  const set = (key: string, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const setVital = (key: string, val: string) =>
    setForm((f) => ({ ...f, vitals: { ...f.vitals, [key]: val } }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.complaint || !form.diagnosis) {
      toast({ title: 'Required fields missing', description: 'Complaint and Diagnosis are required', variant: 'destructive' });
      return;
    }
    addVisit(form);
    toast({ title: 'Visit saved successfully' });
    navigate(`/patients/${patientId}`);
  };

  if (!patient) {
    return <div className="flex h-64 items-center justify-center text-muted-foreground">Patient not found</div>;
  }

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">New Visit</h1>
          <p className="text-sm text-muted-foreground">{patient.name} · {patient.id}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader><CardTitle>Visit Details</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Visit Date</Label>
              <Input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Follow-up Date</Label>
              <Input type="date" value={form.followUpDate} onChange={(e) => set('followUpDate', e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Chief Complaint *</Label>
              <Input value={form.complaint} onChange={(e) => set('complaint', e.target.value)} placeholder="Main reason for visit" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Symptoms</Label>
              <Textarea value={form.symptoms} onChange={(e) => set('symptoms', e.target.value)} placeholder="Describe symptoms" rows={2} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Diagnosis *</Label>
              <Input value={form.diagnosis} onChange={(e) => set('diagnosis', e.target.value)} placeholder="Clinical diagnosis" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />
              Vitals
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[
              { key: 'bp', label: 'Blood Pressure', ph: '120/80' },
              { key: 'pulse', label: 'Pulse', ph: '72 bpm' },
              { key: 'temp', label: 'Temperature', ph: '98.6°F' },
              { key: 'weight', label: 'Weight', ph: '70 kg' },
              { key: 'oxygen', label: 'SpO2', ph: '98%' },
            ].map((v) => (
              <div key={v.key} className="space-y-2">
                <Label className="text-xs">{v.label}</Label>
                <Input
                  value={(form.vitals as Record<string, string>)[v.key]}
                  onChange={(e) => setVital(v.key, e.target.value)}
                  placeholder={v.ph}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Treatment</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Prescription</Label>
              <Textarea value={form.prescription} onChange={(e) => set('prescription', e.target.value)} placeholder="Medicines prescribed" rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Lab Tests</Label>
              <Input value={form.labTests} onChange={(e) => set('labTests', e.target.value)} placeholder="Recommended lab tests" />
            </div>
            <div className="space-y-2">
              <Label>Treatment Plan</Label>
              <Textarea value={form.treatmentPlan} onChange={(e) => set('treatmentPlan', e.target.value)} placeholder="Treatment plan details" rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Doctor Notes</Label>
              <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Additional clinical notes" rows={3} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit"><Save className="mr-2 h-4 w-4" />Save Visit</Button>
        </div>
      </form>
    </div>
  );
};

export default VisitFormPage;
