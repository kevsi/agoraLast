import React from 'react';

export const FeaturesGrid: React.FC = () => {
  const features = [
    { title: "Dernières actus", description: "Ne rate rien de l'actualité.", color: 'red-500' },
    { title: "Tutos pas à pas", description: "Apprends à ton rythme.", color: 'blue-500' },
    { title: "Avis tranchés", description: "Des critiques sans langue de bois.", color: 'purple-500' },
    { title: "Annonces utiles", description: "Trouvez ce dont vous avez besoin.", color: 'emerald-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 py-12">
      {features.map((f, idx) => (
        <div
          key={idx}
          className={`p-6 rounded-lg bg-gray-800 border-l-4 ${
            f.color === 'red-500'
              ? 'border-red-500'
              : f.color === 'blue-500'
              ? 'border-blue-500'
              : f.color === 'purple-500'
              ? 'border-purple-500'
              : f.color === 'emerald-500'
              ? 'border-emerald-500'
              : ''
          }`}
        >
          <h4 className="text-lg font-bold text-white mb-2">{f.title}</h4>
          <p className="text-gray-300 text-sm">{f.description}</p>
        </div>
      ))}
    </div>
  );
};

export default FeaturesGrid;
