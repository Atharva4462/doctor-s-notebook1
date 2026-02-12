import { useRef, useState } from 'react';
import { useTemplateStore, type Template } from '@/stores/templateStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, Star, Trash2, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Templates = () => {
  const { templates, addTemplate, setDefaultTemplate, removeTemplate } = useTemplateStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const type = file.type.includes('pdf') ? 'pdf' : 'image';
    const reader = new FileReader();
    reader.onload = () => {
      addTemplate({
        name: file.name,
        type: type as 'pdf' | 'image',
        dataUrl: reader.result as string,
        isDefault: templates.length === 0,
      });
      toast({ title: 'Template uploaded' });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Templates</h1>
          <p className="text-sm text-muted-foreground">Manage case paper templates</p>
        </div>
        <Button onClick={() => fileInputRef.current?.click()}>
          <Upload className="mr-2 h-4 w-4" />
          Upload Template
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {templates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Upload className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium text-foreground">No templates yet</p>
            <p className="text-sm text-muted-foreground">Upload your clinic case paper template</p>
            <Button className="mt-4" onClick={() => fileInputRef.current?.click()}>
              Upload Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <Card key={t.id}>
              <CardContent className="p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-foreground">{t.name}</p>
                    {t.isDefault && <Badge variant="secondary" className="text-xs">Default</Badge>}
                  </div>
                  <Badge variant="outline" className="text-xs uppercase">{t.type}</Badge>
                </div>

                {t.type === 'image' && (
                  <div className="mb-3 aspect-[3/4] overflow-hidden rounded-md border border-border bg-muted">
                    <img src={t.dataUrl} alt={t.name} className="h-full w-full object-contain" />
                  </div>
                )}

                {t.type === 'pdf' && (
                  <div className="mb-3 flex aspect-[3/4] items-center justify-center rounded-md border border-border bg-muted">
                    <p className="text-sm text-muted-foreground">PDF Template</p>
                  </div>
                )}

                <div className="flex gap-2">
                  {!t.isDefault && (
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => setDefaultTemplate(t.id)}>
                      <Star className="mr-1 h-3 w-3" />
                      Set Default
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => setPreview(t.dataUrl)}>
                    <Eye className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => removeTemplate(t.id)}>
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm"
          onClick={() => setPreview(null)}
        >
          <div className="max-h-[90vh] max-w-[90vw] overflow-auto rounded-lg bg-card p-2 shadow-xl">
            <img src={preview} alt="Preview" className="max-h-[85vh]" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Templates;
