import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Notification({ notification, onClose }) {
  if (!notification) return null;

  const { type = 'success', message, title } = notification;

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [notification, onClose]);

  const config = {
    success: {
      bg: 'bg-emerald-50 border-emerald-300 text-emerald-900',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
      title: title || 'Operación exitosa'
    },
    error: {
      bg: 'bg-rose-50 border-rose-300 text-rose-900',
      icon: <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />,
      title: title || 'Error en el sistema'
    },
    info: {
      bg: 'bg-sky-50 border-sky-300 text-sky-900',
      icon: <Info className="w-5 h-5 text-sky-600 flex-shrink-0" />,
      title: title || 'Información'
    }
  };

  const current = config[type] || config.info;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce-short">
      <div className={`flex items-start p-4 rounded-xl border shadow-lg ${current.bg}`}>
        {current.icon}
        <div className="ml-3 flex-1">
          <p className="text-sm font-semibold">{current.title}</p>
          <p className="text-xs mt-1 text-slate-700">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="ml-3 inline-flex text-slate-400 hover:text-slate-700 focus:outline-none"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
