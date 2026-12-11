import { InfoPage } from '@/components/ui/info-page';

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Légal"
      title="Confidentialité"
      intro="Le détail des traitements de données personnelles sera documenté ici."
      sections={[
        {
          title: 'Données mises en œuvre',
          body: 'Le fonctionnement de la plateforme repose sur les comptes, les publications et les interactions de la communauté.',
        },
      ]}
      note="Les finalités, durées de conservation et droits des utilisateurs seront précisés dans cette page."
    />
  );
}
