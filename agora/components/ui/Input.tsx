"use client";

import React, { useState } from 'react';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = '',
  value,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(!!value);

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(!!e.target.value);
    rest.onChange?.(e);
  };

  const isLabelFloated = isFocused || hasValue;

  return (
    <div className={`relative ${className}`}>
      <input
        className={`w-full px-4 py-3 bg-gray-800/50 backdrop-blur-sm border-2 rounded-xl placeholder-transparent text-white focus:outline-none focus:ring-0 focus:border-yellow-400 shadow-sm transition-all duration-300 ${
          isFocused
            ? 'border-yellow-400 shadow-lg shadow-yellow-400/20'
            : error
            ? 'border-red-500'
            : 'border-gray-600/50 hover:border-gray-500'
        }`}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={handleChange}
        aria-invalid={!!error}
        aria-describedby={error ? `error-${rest.id}` : undefined}
        {...rest}
      />
      {label && (
        <label
          htmlFor={rest.id}
          className={`absolute left-4 transition-all duration-300 pointer-events-none ${
            isLabelFloated
              ? 'top-1 text-xs text-yellow-400 font-semibold'
              : 'top-1/2 -translate-y-1/2 text-gray-400 text-base'
          }`}
        >
          {label}
        </label>
      )}
      {error && (
        <span id={`error-${rest.id}`} className="mt-2 text-xs text-red-400 block" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
