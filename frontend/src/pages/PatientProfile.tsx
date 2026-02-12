import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePatientStore } from '@/stores/patientStore';
import DeletePatientDialog from '@/components/patients/DeletePatientDialog';
import PatientPhotoManager from '@/components/patients/PatientPhotoManager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Plus, FileText, Calendar, Activity, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const formatDate = (iso: string) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const PatientProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { patients, visits, deletePatient, addPatientPhoto, removePatientPhoto } = usePatientStore();
  const [showDelete, setShowDelete] = useState(false);

  const patient = patients.find((p) => p.id === id);
  const patientVisits = visits
    .filter((v) => v.patientId === id)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!patient) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Patient not found</p>
      </div>
    );
  }

  const handleDelete = () => {
    deletePatient(patient.id);
    toast({ title: 'Patient deleted', description: `${patient.name} has been removed.` });
    navigate('/patients');
  };

  const handleAddPhotos = (photos: { dataUrl: string; name: string }[]) => {
    photos.forEach((p) => addPatientPhoto(patient.id, p));
  };

  const infoFields = [
    { label: 'Age', value: `${patient.age} years` },
    { label: 'Gender', value: patient.gender },
    { label: 'Phone', value: patient.phone },
    { label: 'Blood Group', value: patient.bloodGroup },
    { label: 'Emergency Contact', value: patient.emergencyContact },
    { label: 'Address', value: patient.address },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/patients')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold text-foreground">{patient.name}</h1>
          <p className="text-sm text-muted-foreground">
            {patient.id} · Created {formatDate(patient.createdAt)} · Updated {formatDate(patient.updatedAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to={`/patients/${id}/edit`}><Edit className="mr-2 h-4 w-4" />Edit</Link>
          </Button>
          <Button
            variant="outline"
            className="text-destructive hover:text-destructive"
            onClick={() => setShowDelete(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />Delete
          </Button>
          <Button asChild>
            <Link to={`/patients/${id}/visit`}><Plus className="mr-2 h-4 w-4" />New Visit</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Info Card */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader><CardTitle className="text-lg">Patient Info</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {infoFields.map((f) => (
                <div key={f.label}>
                  <p className="text-xs font-medium text-muted-foreground">{f.label}</p>
                  <p className="text-sm text-foreground">{f.value || '—'}</p>
                </div>
              ))}
              {patient.followUpDate && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Follow-up Date</p>
                  <Badge variant="outline" className="mt-0.5 text-xs">
                    <Calendar className="mr-1 h-3 w-3" />
                    {patient.followUpDate}
                  </Badge>
                </div>
              )}
              <div className="border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground">Allergies</p>
                <p className="text-sm text-foreground">{patient.allergies || 'None'}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Past History</p>
                <p className="text-sm text-foreground">{patient.pastHistory || 'None'}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Current Medications</p>
                <p className="text-sm text-foreground">{patient.currentMedications || 'None'}</p>
              </div>
              {patient.notes && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Notes</p>
                  <p className="text-sm text-foreground">{patient.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Photos */}
          <PatientPhotoManager
            photos={patient.photos}
            onAddPhotos={handleAddPhotos}
            onRemovePhoto={(photoId) => removePatientPhoto(patient.id, photoId)}
          />
        </div>

        {/* Visit Timeline */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Visit History</CardTitle>
            <Badge variant="secondary">{patientVisits.length} visits</Badge>
          </CardHeader>
          <CardContent>
            {patientVisits.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No visits recorded</p>
            ) : (
              <div className="space-y-4">
                {patientVisits.map((v) => (
                  <div key={v.id} className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-foreground">{v.date}</span>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link to={`/case-paper/${v.patientId}/${v.id}`}>
                          <FileText className="mr-1 h-3 w-3" />
                          Case Paper
                        </Link>
                      </Button>
                    </div>
                    <p className="text-sm font-medium text-foreground">{v.complaint}</p>
                    <p className="text-sm text-muted-foreground">{v.diagnosis}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge variant="outline" className="text-xs">
                        <Activity className="mr-1 h-3 w-3" />
                        BP: {v.vitals.bp}
                      </Badge>
                      <Badge variant="outline" className="text-xs">Pulse: {v.vitals.pulse}</Badge>
                      <Badge variant="outline" className="text-xs">SpO2: {v.vitals.oxygen}%</Badge>
                    </div>
                    {v.prescription && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        <strong>Rx:</strong> {v.prescription}
                      </p>
                    )}
                    {v.followUpDate && (
                      <p className="mt-1 text-xs text-warning">Follow-up: {v.followUpDate}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DeletePatientDialog
        open={showDelete}
        patientName={patient.name}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  );
};

export default PatientProfile;
