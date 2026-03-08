'use client';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = 'Une erreur est survenue. Veuillez réessayer.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 bg-red-500/5 border border-red-500/20 rounded-lg">
      <div className="text-6xl mb-6">⚠️</div>
      <h2 className="text-2xl font-bold text-white mb-2">Erreur</h2>
      <p className="text-[#888] text-center max-w-md mb-6">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-yellow-400 text-[#030305] font-bold px-6 py-3 rounded-lg hover:translate-y-[-2px] transition-transform"
        >
          Réessayer
        </button>
      )}
    </div>
  );
}
