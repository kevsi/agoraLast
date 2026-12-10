import React from 'react';

export interface TooltipProps {
  text: string;
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({ text, children }) => {
  return (
    <div className="relative group inline-block">
      {children}
      <div className="absolute bottom-full z-10 mb-2 hidden whitespace-nowrap rounded-xs border border-line bg-surface-2 px-2 py-1 text-xs text-ink group-hover:block">
        {text}
      </div>
    </div>
  );
};

export default Tooltip;
