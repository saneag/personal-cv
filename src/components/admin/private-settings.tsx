'use client';
import { useState } from 'react';
import { admin, setupNote } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useEditor } from './context';
import { CvUpload } from './cv-upload';

export function PrivateSettings({ initialPhone, hasCv }: { initialPhone: string; hasCv: boolean }) {
  const { task, setMessage } = useEditor();
  const [phone, setPhone] = useState(initialPhone);
  return (
    <>
      <div className={cn(setupNote, 'mb-[25px]')}>
        <strong>Private settings</strong>
        <p>
          These settings take effect immediately and are never included in public content. Phone
          reveal and downloads still require CAPTCHA verification.
        </p>
      </div>
      <div className={admin.field}>
        <Label htmlFor="private-phone">Phone number</Label>
        <div className={admin.fieldRow}>
          <Input id="private-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Button
            variant="secondary"
            onClick={() =>
              task(async () => {
                const response = await fetch('/api/admin/contact', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ phone }),
                });
                if (!response.ok) throw new Error('Could not save the phone number');
                setMessage('Private phone number saved.');
              })
            }
          >
            Save
          </Button>
        </div>
      </div>
      <CvUpload hasCv={hasCv} />
    </>
  );
}
