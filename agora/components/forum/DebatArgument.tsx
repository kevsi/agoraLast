'use client';
import React from 'react';

export interface DebatArgumentProps {
  author: string;
  text: string;
}

export const DebatArgument: React.FC<DebatArgumentProps> = ({ author, text }) => {
  return (
    <div className="bg-gray-800 p-3 rounded mb-2">
      <span className="text-sm font-semibold text-white">{author}</span>
      <p className="text-gray-300 text-sm mt-1">{text}</p>
    </div>
  );
};

export default DebatArgument;
