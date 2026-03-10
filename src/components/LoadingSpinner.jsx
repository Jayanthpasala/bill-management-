import React from 'react';

const LoadingSpinner = ({ fullScreen }) => {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="size-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      <p className="text-slate-500 text-sm font-medium">Loading StockEase...</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-background-light flex items-center justify-center z-[100]">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
