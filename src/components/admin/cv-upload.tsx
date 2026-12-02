'use client';
import { useRef, useState } from 'react';
import { CircleCheck, Eye, FileText, Trash2, Upload } from 'lucide-react';
import { formatSize, uploadFile } from '@/lib/admin-uploads';
import { admin } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { useEditor } from './context';

export function CvUpload({ hasCv }: { hasCv: boolean }) {
  const { busy, task, ask, setError, setMessage } = useEditor();
  const [cv, setCv] = useState(hasCv);
  const [cvOpen, setCvOpen] = useState(false);
  const [cvVersion, setCvVersion] = useState(0);
  const [cvInfo, setCvInfo] = useState<{ name: string; size: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  function pick(file: File | undefined) {
    if (!file || busy) return;
    if (file.type !== 'application/pdf') {
      setError(true);
      setMessage('The CV must be a PDF file.');
      return;
    }
    task(async () => {
      await uploadFile(file, 'cv');
      setCv(true);
      setCvInfo({ name: file.name, size: file.size });
      setCvVersion((v) => v + 1);
      setMessage('Private CV updated.');
    });
  }
  function remove() {
    ask({
      title: 'Remove the CV?',
      description: 'The CV will no longer be available to download from the site.',
      action: 'Remove',
      run: () =>
        task(async () => {
          const response = await fetch('/api/admin/cv', { method: 'DELETE' });
          if (!response.ok) throw new Error('Could not remove the CV');
          setCv(false);
          setCvOpen(false);
          setCvInfo(null);
          setMessage('Private CV removed.');
        }),
    });
  }

  return (
    <div className={admin.field}>
      <Label htmlFor="cv-upload">Private CV · PDF up to 5 MB</Label>
      <div
        className={cn(
          'rounded-xl border border-dashed border-foreground/20 p-4 transition-colors',
          dragging && 'border-solid border-primary bg-primary/10',
          busy && 'pointer-events-none opacity-60',
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files[0]);
        }}
      >
        <input
          ref={input}
          id="cv-upload"
          type="file"
          hidden
          accept="application/pdf"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        {cv ? (
          <div className="flex flex-wrap items-center gap-3">
            <FileText className="size-9 shrink-0 text-red-500" aria-hidden />
            <div className="min-w-40 flex-1">
              <span className="block truncate font-medium">{cvInfo?.name ?? 'CV.pdf'}</span>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <CircleCheck size={14} className="shrink-0 text-[#2f9e44]" aria-hidden />
                Uploaded{cvInfo ? ' · ' + formatSize(cvInfo.size) : ''}
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                aria-expanded={cvOpen}
                onClick={() => setCvOpen((open) => !open)}
              >
                <Eye size={14} /> {cvOpen ? 'Hide' : 'Preview'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => input.current?.click()}>
                <Upload size={14} /> Replace
              </Button>
              <Button type="button" variant="destructive" onClick={remove}>
                <Trash2 size={14} /> Remove
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="flex w-full flex-col items-center gap-2 py-6 text-center text-[13px] text-muted-foreground"
            onClick={() => input.current?.click()}
          >
            <Upload size={22} aria-hidden />
            <span>
              <strong className="font-medium text-foreground">Choose a PDF</strong> or drag it here
            </span>
          </button>
        )}
      </div>
      {cv && cvOpen && (
        <iframe
          key={cvVersion}
          title="CV preview"
          src="/api/admin/cv"
          className="h-[70vh] w-full rounded-lg border"
        />
      )}
    </div>
  );
}
