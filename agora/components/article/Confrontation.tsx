'use client';
import React from 'react';

export interface ConfrontationProps {
  left: string;
  right: string;
}

export const Confrontation: React.FC<ConfrontationProps> = ({ left, right }) => {
  return (
    <div className="mt-4 grid grid-cols-2 gap-4">
      <div className="bg-gray-800 p-4 rounded">
        <h5 className="font-semibold text-white mb-2">Pour</h5>
        <p className="text-gray-300 text-sm">{left}</p>
      </div>
      <div className="bg-gray-800 p-4 rounded">
        <h5 className="font-semibold text-white mb-2">Contre</h5>
        <p className="text-gray-300 text-sm">{right}</p>
      </div>
    </div>
  );
};

export default Confrontation;
