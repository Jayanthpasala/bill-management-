import React from 'react';

const AlertBanner = ({ message, subMessage, onAction, actionLabel }) => {
  return (
    <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-center gap-3">
      <div className="bg-rose-100 p-2 rounded-full">
        <span className="material-symbols-outlined text-rose-600">warning</span>
      </div>
      <div className="flex-1">
        <p className="text-sm font-bold text-rose-900 leading-tight">{message}</p>
        <p className="text-xs text-rose-700">{subMessage}</p>
      </div>
      {onAction && (
        <button 
          onClick={onAction}
          className="text-rose-600 hover:text-rose-800 font-bold text-xs underline"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default AlertBanner;
