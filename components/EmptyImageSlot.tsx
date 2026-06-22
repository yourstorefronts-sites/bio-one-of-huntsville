'use client';

import { useEditMode } from './EditModeProvider';

// Renders nothing for normal visitors. In image-edit mode it shows a dashed
// "Add a photo" placeholder carrying a data-wf-image marker, so the owner can
// add an image where the block currently renders none (text logo, empty
// above-title slot, imageless card). ImageEditor treats it as an empty target:
// "Add a photo" → save → reload renders the real image from the now-set prop.
export default function EmptyImageSlot({ path, className = '' }: { path: string; className?: string }) {
  const edit = useEditMode();
  if (edit?.mode !== 'image') return null;
  return (
    <div
      data-wf-image={path}
      aria-hidden
      className={`flex items-center justify-center rounded-2xl border-2 border-dashed text-xs ${className}`}
      style={{ borderColor: 'rgba(127,127,127,0.6)', color: 'rgba(127,127,127,0.9)' }}
    >
      Add a photo
    </div>
  );
}
