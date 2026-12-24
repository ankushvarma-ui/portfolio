import { me } from '../data/site.js';

/** A normal download link. Inside a Claude preview, where links cannot download, it uses the preview's save dialog. */
async function savePreview(e) {
  if (!window.claude?.use) return;
  e.preventDefault();
  try {
    const downloads = await window.claude.use('downloads');
    const file = await fetch(me.resume);
    if (!downloads || !file.ok) return;
    await downloads.save({ filename: me.resume, data: await file.blob() });
  } catch { /* the visitor closed the dialog */ }
}

export default function ResumeLink({ className = 'btn', short = false }) {
  return (
    <a className={className} href={me.resume} download={me.resume} onClick={savePreview} aria-label="Download resume">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v9M6 8.5l4 4 4-4M4 16.5h12" /></svg>
      {short ? 'Resume' : 'Download resume'}
    </a>
  );
}
