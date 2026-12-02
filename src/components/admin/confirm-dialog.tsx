'use client';
import type { Confirmation } from '@/lib/admin-helpers';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';

interface Props {
  confirmation: Confirmation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ConfirmDialog({ confirmation, open, onOpenChange }: Props) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirmation?.title}</AlertDialogTitle>
          <AlertDialogDescription>{confirmation?.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          {confirmation?.alternative && (
            <AlertDialogAction variant="secondary" onClick={confirmation.alternative.run}>
              {confirmation.alternative.label}
            </AlertDialogAction>
          )}
          <AlertDialogAction onClick={() => void confirmation?.run()}>
            {confirmation?.action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
