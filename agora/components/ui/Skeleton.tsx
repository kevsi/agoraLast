import React from 'react';

export interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => {
  return (
    <div
      className={`relative overflow-hidden bg-surface-3/60 ${className}`}
    >
      <div className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-ink/10 to-transparent"></div>
    </div>
  );
};

export default Skeleton;
