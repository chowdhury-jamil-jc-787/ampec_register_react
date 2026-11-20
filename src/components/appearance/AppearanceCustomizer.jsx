import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { IconButton } from '../common/IconButton';
import { Modal } from '../common/Modal';
import { AppearanceControls } from './AppearanceControls';

export function AppearanceCustomizer() {
  const [open, setOpen] = useState(false);
  return <>
    <IconButton label="Customize appearance" className="customize-trigger" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
      <SlidersHorizontal size={18} /><i aria-hidden="true" />
    </IconButton>
    <Modal open={open} onClose={() => setOpen(false)} title="Appearance & motion" subtitle="Customize this browser without changing your account or permissions." size="appearance">
      <AppearanceControls />
    </Modal>
  </>;
}
