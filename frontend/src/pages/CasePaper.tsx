import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePatientStore } from '@/stores/patientStore';
import { useTemplateStore, type CanvasPage } from '@/stores/templateStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import HandwritingCanvas from '@/components/canvas/HandwritingCanvas';
import { ArrowLeft, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const CasePaper = () => {
  const { patientId, visitId } = useParams<{ patientId: string; visitId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { patients, visits } = usePatientStore();
  const { saveCasePaper, updateCasePaper, getPatientCasePapers } = useTemplateStore();

  const patient = patients.find((p) => p.id === patientId);
  const visit = visits.find((v) => v.id === visitId);

  const existingCp = getPatientCasePapers(patientId || '').find((cp) => cp.visitId === visitId);

  const [pages, setPages] = useState<CanvasPage[]>(
    existingCp?.pages || [{ id: 'page-0', json: '' }]
  );
  const [prescription, setPrescription] = useState(visit?.prescription || '');
  const [labTests, setLabTests] = useState(visit?.labTests || '');
  const [treatmentPlan, setTreatmentPlan] = useState(visit?.treatmentPlan || '');
  const [nextVisitDate, setNextVisitDate] = useState(visit?.followUpDate || '');

  if (!patient || !visit) {
    return <div className="flex h-64 items-center justify-center text-muted-foreground">Visit not found</div>;
  }

  const handleSave = () => {
    if (existingCp) {
      updateCasePaper(existingCp.id, pages);
    } else {
      saveCasePaper({
        patientId: patientId!,
        visitId: visitId!,
        pages,
      });
    }
    toast({ title: 'Case paper saved' });
  };

  return (
    <div className="animate-fade-in flex h-[calc(100vh-5rem)] flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-display text-xl font-bold text-foreground">Case Paper</h1>
          <p className="text-sm text-muted-foreground">
            {patient.name} · {visit.date} · {visit.complaint}
          </p>
        </div>
        <Button onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" />
          Save
        </Button>
      </div>

      {/* Split Layout */}
      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Left: Form Fields */}
        <div className="w-80 shrink-0 space-y-4 overflow-y-auto lg:w-96">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Visit Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Complaint: </span>
                <span className="text-foreground">{visit.complaint}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Diagnosis: </span>
                <span className="text-foreground">{visit.diagnosis}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Vitals: </span>
                <span className="text-foreground">
                  BP {visit.vitals.bp} | P {visit.vitals.pulse} | T {visit.vitals.temp} | W {visit.vitals.weight} | O2 {visit.vitals.oxygen}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Prescription</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={prescription}
                onChange={(e) => setPrescription(e.target.value)}
                placeholder="Enter prescription..."
                rows={4}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Lab Tests</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={labTests}
                onChange={(e) => setLabTests(e.target.value)}
                placeholder="Recommended lab tests..."
                rows={2}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Treatment Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={treatmentPlan}
                onChange={(e) => setTreatmentPlan(e.target.value)}
                placeholder="Treatment plan..."
                rows={3}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Next Visit</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                type="date"
                value={nextVisitDate}
                onChange={(e) => setNextVisitDate(e.target.value)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right: Canvas */}
        <div className="flex-1 overflow-hidden rounded-lg border border-border">
          <HandwritingCanvas pages={pages} onPagesChange={setPages} />
        </div>
      </div>
    </div>
  );
};

export default CasePaper;
