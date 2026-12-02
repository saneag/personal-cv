export const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const videoTypes = ['video/mp4', 'video/webm'];
export const maxVideoBytes = 100 * 1024 * 1024;
export async function uploadVideo(file: File) {
  if (file.size > maxVideoBytes) throw new Error('Video is too large. Maximum 100 MB.');
  const response = await fetch('/api/admin/videos', {
    method: 'POST',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Upload failed');
  return result.id as string;
}
export function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? Math.max(1, Math.round(bytes / 1024)) + ' KB'
    : (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
export async function uploadFile(file: File, kind: 'image' | 'cv') {
  const max = 5 * 1024 * 1024;
  if (file.size > max) throw new Error('File is too large. Maximum 5 MB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const uploadId = crypto.randomUUID();
  const chunkSize = 512 * 1024;
  const parts = Math.ceil(bytes.length / chunkSize);
  for (let part = 0; part < parts; part++) {
    const chunk = bytes.subarray(part * chunkSize, (part + 1) * chunkSize);
    let binary = '';
    for (let i = 0; i < chunk.length; i += 32768)
      binary += String.fromCharCode(...chunk.subarray(i, i + 32768));
    const response = await fetch('/api/admin/upload-parts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uploadId, index: part, data: btoa(binary) }),
    });
    if (!response.ok) throw new Error('Upload interrupted. Please try again.');
  }
  const response = await fetch('/api/admin/assets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, uploadId, parts }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Upload failed');
  return result.id as string;
}
