import React from 'react';

const StockBar = ({ current, min, label }) => {
  const percentage = Math.min(100, (current / (min * 2)) * 100);
  let color = 'bg-green-500';
  let statusText = 'Healthy';

  if (current < min) {
    color = 'bg-red-500';
    statusText = 'Low Stock';
  } else if (current < min * 1.5) {
    color = 'bg-amber-500';
    statusText = 'Reorder Soon';
  }

  return (
    <div className="w-full">
      <div className="flex justify-between items-end mb-1">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <span className={`text-[10px] font-bold uppercase ${color.replace('bg-', 'text-')}`}>
          {statusText}
        </span>
      </div>
      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
        <div 
          className={`${color} h-full rounded-full transition-all duration-500`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default StockBar;
