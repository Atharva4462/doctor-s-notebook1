import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface DeletePatientDialogProps {
  open: boolean;
  patientName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeletePatientDialog = ({ open, patientName, onConfirm, onCancel }: DeletePatientDialogProps) => (
  <AlertDialog open={open} onOpenChange={(v) => !v && onCancel()}>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete Patient</AlertDialogTitle>
        <AlertDialogDescription>
          Are you sure you want to delete <strong>{patientName}</strong>? This will permanently remove the
          patient record, all their visits, case papers, and photos. This action cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
        <AlertDialogAction
          onClick={onConfirm}
          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
        >
          Delete Patient
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export default DeletePatientDialog;
