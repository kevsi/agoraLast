import { InfoPage } from '@/components/ui/info-page';

export default function CookiesPage() {
  return (
    <InfoPage
      eyebrow="Légal"
      title="Cookies"
      intro="Voici ce que le front d'AGORA conserve localement, tel qu'implémenté dans l'application."
      sections={[
        {
          title: 'Session',
          body: 'Le jeton d’authentification est conservé dans le stockage local du navigateur sous la clé « agora_token ».',
        },
      ]}
      note="Aucun traceur publicitaire n'est déclaré par le code du front ; la liste sera complétée si l'application en ajoute."
    />
  );
}
