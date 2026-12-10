import * as React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** `interactive` ajoute l'état survolé (bordure + léger soulèvement). */
  interactive?: boolean;
}

/** Surface éditoriale : bordure fine, rayon sobre, aucune ombre néon. */
export function Card({ className, interactive, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-md border border-line bg-surface-1',
        interactive &&
          'transition-colors duration-150 ease-out hover:border-line-strong hover:bg-surface-2',
        className,
      )}
      {...props}
    />
  );
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5', className)} {...props} />;
}
