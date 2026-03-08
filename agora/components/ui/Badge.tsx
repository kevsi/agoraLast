import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  color?: 'red' | 'green' | 'yellow' | 'blue' | 'purple' | 'gray';
  className?: string;
}

const colorClasses: Record<string, string> = {
  red: 'bg-red-500 text-white',
  green: 'bg-green-500 text-white',
  yellow: 'bg-yellow-400 text-gray-900',
  blue: 'bg-blue-500 text-white',
  purple: 'bg-purple-500 text-white',
  gray: 'bg-gray-600 text-white',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  color = 'gray',
  className = '',
  ...rest
}) => {
  return (
    <span
      className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
        colorClasses[color]
      } ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
};

export default Badge;
