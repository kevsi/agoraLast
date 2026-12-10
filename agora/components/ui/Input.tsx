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
        className={`w-full rounded-sm border bg-surface-2 px-4 py-3 text-ink placeholder-transparent transition-colors duration-200 focus:border-accent focus:outline-none ${
          isFocused
            ? 'border-accent'
            : error
            ? 'border-zone-pulse'
            : 'border-line hover:border-line-strong'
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
          className={`pointer-events-none absolute left-4 transition-all duration-300 ${
            isLabelFloated
              ? 'top-1 text-xs font-semibold text-accent'
              : 'top-1/2 -translate-y-1/2 text-base text-ink-subtle'
          }`}
        >
          {label}
        </label>
      )}
      {error && (
        <span id={`error-${rest.id}`} className="mt-2 block text-xs text-zone-pulse" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
