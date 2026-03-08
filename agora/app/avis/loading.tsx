export default function AvisLoading() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Avis & Critiques</h1>
      <div className="grid gap-6 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-4 animate-pulse">
            <div className="bg-gray-700 h-48 rounded mb-4"></div>
            <div className="bg-gray-700 h-6 rounded mb-3"></div>
            <div className="bg-gray-700 h-4 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    </div>
  );
}