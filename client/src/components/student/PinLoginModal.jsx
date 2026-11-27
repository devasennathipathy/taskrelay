import { useState } from 'react';
import Modal from '../common/Modal.jsx';

export default function PinLoginModal({ onSubmit, onClose }) {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await onSubmit(pin); } finally { setBusy(false); setPin(''); }
  };

  return (
    <Modal title="Enter student PIN" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <input autoFocus className="input text-center text-2xl tracking-[0.6em]" inputMode="numeric" maxLength={4} placeholder="----" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
        <button className="btn-primary w-full" disabled={pin.length !== 4 || busy}>Open student board</button>
      </form>
    </Modal>
  );
}
