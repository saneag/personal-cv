'use client';
import { useState } from 'react';
import { CircleAlert, CircleCheck, Ellipsis, Menu } from 'lucide-react';
import type { Portfolio } from '@/lib/schema';
import { redo, undo } from '@/lib/history';
import { titles } from '@/lib/admin-helpers';
import { admin } from '@/lib/styles';
import { cn } from '@/lib/utils';
import { ActionButtons } from './admin/action-buttons';
import { ConfirmDialog } from './admin/confirm-dialog';
import { EditorProvider } from './admin/context';
import { Fields } from './admin/fields';
import { LanguageTabs } from './admin/language-tabs';
import { PrivateSettings } from './admin/private-settings';
import { SidebarContent } from './admin/sidebar';
import { useAdminEditor } from './admin/use-admin-editor';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from './ui/sheet';
import { TooltipProvider } from './ui/tooltip';

interface Props {
  initial: Portfolio;
  initialPublished: Portfolio;
  initialRevision: number;
  initialPhone: string;
  initialSection: string;
  hasCv: boolean;
}

export function AdminEditor({ initialPhone, hasCv, ...options }: Props) {
  const editor = useAdminEditor(options);
  const { section, dirty, busy, locale, message, error, history } = editor;
  const [menuOpen, setMenuOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const actions = {
    busy,
    dirty,
    unpublished: editor.unpublished,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    locale,
    onReset: editor.resetToPublished,
    onUndo: () => editor.step(undo),
    onRedo: () => editor.step(redo),
    onPreviewBlocked: () => {
      editor.setError(true);
      editor.setMessage('Save your draft before previewing.');
    },
    onDiscard: editor.discardChanges,
    onSave: () => editor.save('save'),
    onPublish: () =>
      editor.ask({
        title: 'Publish the saved draft?',
        description: 'The draft goes live in all three languages on the next page load.',
        action: 'Publish',
        run: () => editor.save('publish'),
      }),
  };
  const sidebar = {
    section,
    dirty,
    onSection: editor.openSection,
    onLeave: editor.leaveWith,
  };

  return (
    <EditorProvider value={{ ...options, ...editor }}>
      <TooltipProvider>
        <div className={admin.shell}>
          <aside className={cn(admin.sidebar, admin.aside)}>
            <SidebarContent {...sidebar} />
          </aside>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetContent className={admin.sidebar}>
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Editor sections and site link</SheetDescription>
              <SidebarContent {...sidebar} onNavigate={() => setMenuOpen(false)} />
            </SheetContent>
          </Sheet>
          <main className={admin.main}>
            <header className={admin.toolbar}>
              <div className="flex items-center gap-3.5">
                <Button
                  variant="secondary"
                  size="icon"
                  className={admin.menuButton}
                  aria-label="Open menu"
                  onClick={() => setMenuOpen(true)}
                >
                  <Menu size={16} />
                </Button>
                <div>
                  <h1>{titles[section]}</h1>
                  <span>
                    {dirty ? 'Unsaved changes' : 'Draft saved'} · Revision {editor.revision}
                  </span>
                </div>
              </div>
              <div className={cn(admin.toolbarActions, 'max-[600px]:hidden')}>
                <ActionButtons {...actions} />
              </div>
            </header>
            <div className={admin.body}>
              {message && (
                <Alert
                  variant={error ? 'destructive' : 'default'}
                  role={error ? 'alert' : 'status'}
                >
                  {error ? <CircleAlert /> : <CircleCheck />}
                  <AlertDescription className={error ? 'text-destructive' : 'text-foreground'}>
                    {message}
                  </AlertDescription>
                </Alert>
              )}
              {section !== 'private' && (
                <LanguageTabs locale={locale} onChange={editor.setLocale} />
              )}
              <fieldset disabled={busy} className={admin.fields}>
                {section === 'private' ? (
                  <PrivateSettings initialPhone={initialPhone} hasCv={hasCv} />
                ) : (
                  <Fields value={editor.data[section as keyof Portfolio]} path={[section]} />
                )}
              </fieldset>
            </div>
          </main>
          <Popover open={actionsOpen} onOpenChange={setActionsOpen}>
            <PopoverTrigger asChild>
              <Button
                size="icon"
                aria-label="Open actions"
                className="fixed right-5 bottom-5 z-40 size-12 rounded-full shadow-lg min-[601px]:hidden"
              >
                <Ellipsis size={20} />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="end"
              sideOffset={10}
              className="flex w-48 flex-col gap-1.5 p-2 [&>div]:contents [&_span.sr-only]:not-sr-only [&_[data-slot=button]]:w-full [&_[data-slot=button]]:px-3 [&_[data-action=reset]]:bg-destructive [&_[data-action=reset]]:text-white [&_[data-action=reset]:hover]:bg-destructive/90 [&_[data-slot=button]]:justify-start [&_[data-slot=button]]:text-[12px] [&>span]:flex"
              onClick={() => setActionsOpen(false)}
            >
              <ActionButtons {...actions} />
            </PopoverContent>
          </Popover>
        </div>
        <ConfirmDialog
          confirmation={editor.confirmation}
          open={editor.confirmOpen}
          onOpenChange={editor.setConfirmOpen}
        />
      </TooltipProvider>
    </EditorProvider>
  );
}
