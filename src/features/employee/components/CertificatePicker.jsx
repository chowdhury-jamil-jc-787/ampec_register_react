import { Paperclip } from 'lucide-react';
import { useToast } from '../../../hooks/useToast';

export function CertificatePicker({ file, onChange, busy, optional = false }) {
  const { showToast } = useToast();
  return (
    <div className="cert-picker">
      <label>
        <Paperclip size={18} aria-hidden="true" />
        <span>
          <strong>{file?.name || 'Doctor’s certificate'}</strong>
          <small>{optional ? 'Optional · ' : ''}JPG, PNG or WebP · Up to 10 MiB</small>
        </span>
        <b>{file ? 'Replace' : optional ? 'Choose file' : 'Upload'}</b>
        <input
          type="file"
          aria-label="Choose certificate"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={(e) => {
            const selected = e.target.files?.[0];
            e.target.value = '';
            if (!selected) return;
            if (
              !['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) ||
              selected.size > 10 * 1024 * 1024 ||
              !selected.size
            )
              return showToast('Choose a JPG, PNG or WebP image up to 10 MiB.', { type: 'error' });
            onChange(selected);
          }}
        />
      </label>
      {file && (
        <button type="button" disabled={busy} onClick={() => onChange(null)}>
          Remove file
        </button>
      )}
    </div>
  );
}
