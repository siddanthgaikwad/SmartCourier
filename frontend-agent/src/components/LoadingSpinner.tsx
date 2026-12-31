import React from 'react';

const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center min-h-[40vh] py-20">
    <div className="relative w-24 h-24 mb-10">
      <div className="absolute inset-0 border-[10px] border-gray-100 rounded-[30px] rotate-45" />
      <div className="absolute inset-0 border-[10px] border-yellow-500 border-t-transparent rounded-[30px] animate-spin rotate-45" />
    </div>
    <p className="text-[#071a2a] font-black text-2xl tracking-[0.2em] animate-pulse uppercase">{message}</p>
  </div>
);

export default LoadingSpinner;
