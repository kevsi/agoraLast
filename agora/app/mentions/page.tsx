import { InfoPage } from '@/components/ui/info-page';

export default function MentionsPage() {
  return (
    <InfoPage
      eyebrow="Légal"
      title="Mentions légales"
      intro="Les informations d'édition seront publiées ici dès qu'elles seront communiquées."
      sections={[
        {
          title: 'Identité du service',
          body: 'AGORA — La place publique numérique : plateforme communautaire d’actualités, de tutoriels, d’avis, d’annonces et de débats.',
        },
      ]}
      note="L'éditeur, le responsable de publication et l'hébergeur ne sont pas encore renseignés : aucune information n'est inventée en leur place."
    />
  );
}
