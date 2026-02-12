import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImagePlus, X, Camera } from 'lucide-react';
import type { PatientPhoto } from '@/stores/patientStore';

interface PatientPhotoManagerProps {
  photos: PatientPhoto[];
  onAddPhotos: (photos: { dataUrl: string; name: string }[]) => void;
  onRemovePhoto: (photoId: string) => void;
  readOnly?: boolean;
}

const PatientPhotoManager = ({ photos, onAddPhotos, onRemovePhoto, readOnly }: PatientPhotoManagerProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    const newPhotos: { dataUrl: string; name: string }[] = [];
    let processed = 0;

    Array.from(files).forEach((file) => {
      if (file.size > MAX_SIZE) {
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        newPhotos.push({ dataUrl: reader.result as string, name: file.name });
        processed++;
        if (processed === files.length) {
          onAddPhotos(newPhotos);
        }
      };
      reader.onerror = () => {
        processed++;
        if (processed === files.length && newPhotos.length > 0) {
          onAddPhotos(newPhotos);
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">
          <Camera className="mr-2 inline h-4 w-4" />
          Patient Photos
        </CardTitle>
        {!readOnly && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus className="mr-1 h-4 w-4" />
            Add Photos
          </Button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFiles}
        />
      </CardHeader>
      <CardContent>
        {photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border py-8 text-muted-foreground">
            <Camera className="mb-2 h-8 w-8" />
            <p className="text-sm">No photos uploaded</p>
            {!readOnly && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload photos
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-border">
                <img
                  src={photo.dataUrl}
                  alt={photo.name}
                  className="aspect-square w-full object-cover"
                />
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => onRemovePhoto(photo.id)}
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
                <p className="truncate px-1 py-0.5 text-[10px] text-muted-foreground">{photo.name}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientPhotoManager;
