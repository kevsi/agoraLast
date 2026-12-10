import React from 'react';

export const FeaturesGrid: React.FC = () => {
  const features = [
    {
      title: 'Dernières actus',
      description: "Ne rate rien de l'actualité.",
      tone: 'border-zone-pulse',
    },
    {
      title: 'Tutos pas à pas',
      description: 'Apprends à ton rythme.',
      tone: 'border-zone-savoir',
    },
    {
      title: 'Avis tranchés',
      description: 'Des critiques sans langue de bois.',
      tone: 'border-zone-avis',
    },
    {
      title: 'Annonces utiles',
      description: 'Trouvez ce dont vous avez besoin.',
      tone: 'border-zone-place',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 py-12 md:grid-cols-2 lg:grid-cols-4">
      {features.map((f) => (
        <div
          key={f.title}
          className={`rounded-md border border-line border-l-4 bg-surface-1 p-6 ${f.tone}`}
        >
          <h4 className="mb-2 text-h4 font-semibold text-ink">{f.title}</h4>
          <p className="text-sm leading-relaxed text-ink-muted">{f.description}</p>
        </div>
      ))}
    </div>
  );
};

export default FeaturesGrid;
