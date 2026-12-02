'use client';
import { human, isGallery, themedLabels, type Path } from '@/lib/admin-helpers';
import { uploadFile, uploadVideo, videoTypes } from '@/lib/admin-uploads';
import { admin } from '@/lib/styles';
import { ImageDropzone } from '../admin-fields';
import { ImageLightbox } from '../image-lightbox';
import { MonthPicker } from '../month-picker';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useEditor } from './context';

interface Props {
  value: string;
  path: Path;
  id: string;
}

function GalleryThumbnail({ value, path }: Pick<Props, 'value' | 'path'>) {
  const src = '/api/assets/' + value + '?preview=1';
  const alt = 'Screenshot ' + (Number(path.at(-1)) + 1);
  return (
    <div className={admin.field}>
      <ImageLightbox src={src} alt={alt} className="block">
        <img className={admin.thumbnail} src={src} alt={alt} />
      </ImageLightbox>
    </div>
  );
}

function VideoField({ value, path, id }: Props) {
  const { busy, task, update, setMessage } = useEditor();
  const key = String(path.at(-1));
  return (
    <div className={admin.field}>
      <Label htmlFor={id}>{themedLabels[key]} · MP4 or WebM, up to 100 MB</Label>
      <ImageDropzone
        id={id}
        value={value}
        busy={busy}
        accept={videoTypes}
        noun="video"
        preview={
          <video
            className="max-h-[260px] w-full"
            src={'/api/assets/' + value + '?preview=1'}
            controls
            muted
            preload="metadata"
            onClick={(e) => e.stopPropagation()}
          />
        }
        onFile={(file) =>
          task(async () => {
            update(path, await uploadVideo(file));
            setMessage('Video uploaded. Save the draft to keep it.');
          })
        }
        onRemove={() => update(path, '')}
      />
      <small>
        Plays muted and looped on the home page card only. Keep it short (10–20 s) and a few MB so
        the page stays fast.
      </small>
    </div>
  );
}

function ImageField({ value, path, id }: Props) {
  const { busy, task, update, setMessage } = useEditor();
  return (
    <div className={admin.field}>
      <Label htmlFor={id}>Screenshot · JPEG, PNG, WebP, up to 5 MB</Label>
      <ImageDropzone
        id={id}
        value={value}
        busy={busy}
        onFile={(file) =>
          task(async () => {
            update(path, await uploadFile(file, 'image'));
            setMessage('Image uploaded. Save the draft to keep it.');
          })
        }
        onRemove={() => update(path, '')}
      />
    </div>
  );
}

function TextField({ value, path, id }: Props) {
  const { update } = useEditor();
  const key = String(path.at(-1));
  const monthField = path[0] === 'experience' && (key === 'start' || key === 'end');
  const label = monthField
    ? key === 'start'
      ? 'Start date'
      : 'End date'
    : Number.isInteger(Number(key))
      ? 'Value'
      : human(key);
  return (
    <div className={admin.field}>
      <Label htmlFor={id}>{label}</Label>
      {monthField ? (
        <MonthPicker
          id={id}
          value={value}
          onChange={(next) => update(path, next)}
          emptyLabel={key === 'start' ? 'Select a month' : 'Present'}
          clearLabel={key === 'end' ? 'Present (current role)' : undefined}
        />
      ) : (
        <Input id={id} value={value} onChange={(e) => update(path, e.target.value)} />
      )}
      {monthField && key === 'end' && <small>Choose Present for a current role.</small>}
      {key === 'slug' && (
        <small>Changing this changes the project URL. Keep published slugs stable.</small>
      )}
    </div>
  );
}

export function StringField(props: Props) {
  const key = String(props.path.at(-1));
  if (isGallery(props.path.at(-2))) return <GalleryThumbnail {...props} />;
  if (key === 'previewVideo' || key === 'previewVideoLight') return <VideoField {...props} />;
  if (key === 'image') return <ImageField {...props} />;
  return <TextField {...props} />;
}
