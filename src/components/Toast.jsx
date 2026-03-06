import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

let addToastFn = null;

export function toast(message, type = 'info') {
  if (addToastFn) addToastFn({ message, type, id: Date.now() });
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((t) => {
    setToasts((prev) => [...prev, t]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== t.id));
    }, 4000);
  }, []);

  useEffect(() => {
    addToastFn = addToast;
    return () => { addToastFn = null; };
  }, [addToast]);

  const icons = {
    success: <CheckCircle size={18} color="#22c55e" />,
    error: <XCircle size={18} color="#ef4444" />,
    info: <Info size={18} color="#4f46e5" />
  };

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          {icons[t.type]}
          <span style={{ flex: 1 }}>{t.message}</span>
          <button className="btn-icon" onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}>
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
