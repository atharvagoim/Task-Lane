import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

// Asks before something is deleted for good. Cancel has the focus, so Enter cannot delete by accident.
export default function Confirm({ title, text, action, closing, onConfirm, onCancel }) {
  const dialog = useRef(null);
  const cancel = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
    cancel.current.focus();
  }, []);

  return (
    <dialog ref={dialog} role="alertdialog" className={closing ? 'confirm closing' : 'confirm'} aria-labelledby="confirm-title" aria-describedby="confirm-text"
      onClose={onCancel} onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <span className="confirm-icon"><Icon name="trash" size={26} /></span>
      <h2 id="confirm-title">{title}</h2>
      <p id="confirm-text" className="muted">{text}</p>
      <div className="confirm-actions">
        <button ref={cancel} type="button" onClick={onCancel}>Cancel</button>
        <button type="button" className="confirm-yes" onClick={onConfirm}>{action}</button>
      </div>
    </dialog>
  );
}
