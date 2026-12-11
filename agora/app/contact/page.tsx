import { InfoPage } from '@/components/ui/info-page';

export default function ContactPage() {
  return (
    <InfoPage
      eyebrow="Légal"
      title="Contact"
      intro="Aucun canal de contact officiel n'est encore publié pour AGORA."
      sections={[
        {
          title: 'Communauté',
          body: 'Les règles de vie de la communauté et les recours disponibles sont décrits dans la charte.',
        },
      ]}
      note="Les coordonnées seront ajoutées ici dès qu'elles seront fournies par l'équipe du service."
    />
  );
}
