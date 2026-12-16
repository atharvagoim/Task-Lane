import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

// A panel that slides in from the side, or from the bottom on phones.
export default function Sheet({ label, closing, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  return (
    <dialog ref={dialog} className={closing ? 'sheet closing' : 'sheet'} aria-label={label} onClose={onClose}
      onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <button type="button" className="round close sheet-close" aria-label="Close" onClick={onClose}><Icon name="close" /></button>
      {children}
    </dialog>
  );
}
