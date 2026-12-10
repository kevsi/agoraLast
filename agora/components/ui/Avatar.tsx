import React from 'react';
import Image from 'next/image';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses: Record<string, string> = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = 'avatar',
  size = 'md',
  className = '',
  ...rest
}) => {
  return (
    <div
      className={`relative overflow-hidden rounded-full bg-surface-3 ${
        sizeClasses[size]
      } ${className}`}
      {...rest}
    >
      {src ? (
        <Image src={src} alt={alt} fill sizes="100%" />
      ) : (
        <span className="flex items-center justify-center text-ink-muted">
          {alt.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
};

export default Avatar;
