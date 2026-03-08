'use client';
import React, { useState } from 'react';

interface ReportButtonProps {
  small?: boolean;
}

export const ReportButton: React.FC<ReportButtonProps> = ({ small }) => {
  const [reported, setReported] = useState(false);

  const handleClick = () => {
    setReported(true);
    // placeholder for actual report logic
  };

  return (
    <button
      onClick={handleClick}
      className={`text-xs text-red-400 hover:text-red-200 transition-colors ${
        small ? '' : 'px-2 py-1'
      }`}
      disabled={reported}
    >
      {reported ? 'Signalé' : 'Signaler'}
    </button>
  );
};

export default ReportButton;
