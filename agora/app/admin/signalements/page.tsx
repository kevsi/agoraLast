import { InfoPage } from '@/components/ui/info-page';

export default function SignalementsPage() {
  return (
    <InfoPage
      eyebrow="Communauté"
      title="Signalements"
      intro="Espace prévu pour le suivi des signalements de la communauté."
      sections={[
        {
          title: 'État du service',
          body: 'Le dépôt et le suivi des signalements ne sont pas encore branchés sur l’API ; aucun formulaire n’est affiché tant qu’il ne peut pas enregistrer de donnée.',
        },
      ]}
    />
  );
}
