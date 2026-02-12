import { useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePatientStore, type Patient, type PatientPhoto } from '@/stores/patientStore';
import PatientPhotoManager from '@/components/patients/PatientPhotoManager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type FormData = Omit<Patient, 'id' | 'createdAt' | 'updatedAt' | 'lastVisit'>;

const emptyForm: FormData = {
  name: '', age: 0, gender: 'Male', phone: '', address: '',
  bloodGroup: '', emergencyContact: '', allergies: '', pastHistory: '',
  currentMedications: '', followUpDate: '', photos: [], notes: '',
};

const PatientForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { patients, addPatient, updatePatient, addPatientPhoto, removePatientPhoto, nextPatientId } = usePatientStore();

  const existing = id && id !== 'new' ? patients.find((p) => p.id === id) : null;
  const [form, setForm] = useState<FormData>(
    existing
      ? {
          name: existing.name,
          age: existing.age,
          gender: existing.gender,
          phone: existing.phone,
          address: existing.address,
          bloodGroup: existing.bloodGroup,
          emergencyContact: existing.emergencyContact,
          allergies: existing.allergies,
          pastHistory: existing.pastHistory,
          currentMedications: existing.currentMedications,
          followUpDate: existing.followUpDate || '',
          photos: existing.photos,
          notes: existing.notes || '',
        }
      : emptyForm
  );
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const set = (key: keyof FormData, val: string | number) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleAddPhotos = (newPhotos: { dataUrl: string; name: string }[]) => {
    if (existing) {
      // Directly add to store for existing patient
      newPhotos.forEach((p) => addPatientPhoto(existing.id, p));
      // Refresh local form state
      const updated = patients.find((pt) => pt.id === existing.id);
      if (updated) setForm((f) => ({ ...f, photos: updated.photos }));
    } else {
      // For new patients, keep in local state
      const localPhotos: PatientPhoto[] = newPhotos.map((p) => ({
        id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dataUrl: p.dataUrl,
        name: p.name,
        addedAt: new Date().toISOString(),
      }));
      setForm((f) => ({ ...f, photos: [...f.photos, ...localPhotos] }));
    }
  };

  const handleRemovePhoto = (photoId: string) => {
    if (existing) {
      removePatientPhoto(existing.id, photoId);
      const updated = patients.find((pt) => pt.id === existing.id);
      if (updated) setForm((f) => ({ ...f, photos: updated.photos }));
    } else {
      setForm((f) => ({ ...f, photos: f.photos.filter((p) => p.id !== photoId) }));
    }
  };

  const validate = (): string | null => {
    if (!form.name.trim()) return 'Full Name is required';
    if (!form.phone.trim()) return 'Phone Number is required';
    if (form.phone.trim().length < 10) return 'Phone Number must be at least 10 digits';
    if (form.age <= 0 || form.age > 150) return 'Age must be between 1 and 150';
    if (form.followUpDate) {
      const fDate = new Date(form.followUpDate);
      if (isNaN(fDate.getTime())) return 'Invalid follow-up date';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    const err = validate();
    if (err) {
      toast({ title: 'Validation Error', description: err, variant: 'destructive' });
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);

    // Simulate async delay for UX
    await new Promise((r) => setTimeout(r, 400));

    try {
      if (existing) {
        const { photos: _, ...formWithoutPhotos } = form;
        updatePatient(existing.id, formWithoutPhotos);
        toast({ title: 'Patient Updated', description: `${form.name} has been updated successfully.` });
        navigate(`/patients/${existing.id}`);
      } else {
        const newId = addPatient(form);
        toast({ title: 'Patient Added', description: `${form.name} (${newId}) has been registered.` });
        navigate('/patients');
      }
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const displayId = existing?.id || nextPatientId();

  // For existing patient, get fresh photos from store
  const currentPhotos = existing
    ? patients.find((pt) => pt.id === existing.id)?.photos || []
    : form.photos;

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {existing ? 'Edit Patient' : 'New Patient'}
          </h1>
          <p className="text-sm text-muted-foreground">Patient ID: {displayId}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input id="name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Enter full name" maxLength={100} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Age *</Label>
              <Input id="age" type="number" min={1} max={150} value={form.age || ''} onChange={(e) => set('age', parseInt(e.target.value) || 0)} placeholder="Age" />
            </div>
            <div className="space-y-2">
              <Label>Gender *</Label>
              <Select value={form.gender} onValueChange={(v) => set('gender', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input id="phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="Phone number" maxLength={15} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bloodGroup">Blood Group</Label>
              <Select value={form.bloodGroup} onValueChange={(v) => set('bloodGroup', v)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Full address" maxLength={200} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="emergency">Emergency Contact</Label>
              <Input id="emergency" value={form.emergencyContact} onChange={(e) => set('emergencyContact', e.target.value)} placeholder="Emergency contact" maxLength={15} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="followUp">Follow-up Date</Label>
              <Input id="followUp" type="date" value={form.followUpDate || ''} onChange={(e) => set('followUpDate', e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Medical History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="allergies">Allergies</Label>
              <Textarea id="allergies" value={form.allergies} onChange={(e) => set('allergies', e.target.value)} placeholder="Known allergies" rows={2} maxLength={500} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pastHistory">Past Medical History</Label>
              <Textarea id="pastHistory" value={form.pastHistory} onChange={(e) => set('pastHistory', e.target.value)} placeholder="Previous conditions, surgeries..." rows={3} maxLength={1000} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="meds">Current Medications</Label>
              <Textarea id="meds" value={form.currentMedications} onChange={(e) => set('currentMedications', e.target.value)} placeholder="Ongoing medications" rows={2} maxLength={500} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Case Notes</Label>
              <Textarea id="notes" value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Additional notes about this patient..." rows={3} maxLength={2000} />
            </div>
          </CardContent>
        </Card>

        {/* Photo Manager */}
        <div className="mt-4">
          <PatientPhotoManager
            photos={currentPhotos}
            onAddPhotos={handleAddPhotos}
            onRemovePhoto={handleRemovePhoto}
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {existing ? 'Update Patient' : 'Save Patient'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PatientForm;
