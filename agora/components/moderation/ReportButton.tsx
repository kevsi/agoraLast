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
      className={`text-xs text-zone-pulse transition-colors duration-150 hover:text-ink ${
        small ? '' : 'px-2 py-1'
      }`}
      disabled={reported}
    >
      {reported ? 'Signalé' : 'Signaler'}
    </button>
  );
};

export default ReportButton;
