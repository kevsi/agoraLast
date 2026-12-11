import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

interface WelcomeUser {
  username: string;
  email: string;
}

interface InviteUser {
  email: string;
  inviteUrl: string;
  invitedBy: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private mailerService: MailerService) {}

  /**
   * Envoie un email de bienvenue à un nouvel utilisateur
   * Ne bloque jamais l'inscription si l'email échoue (try/catch silencieux)
   */
  async sendWelcome(user: WelcomeUser): Promise<void> {
    try {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

      await this.mailerService.sendMail({
        to: user.email,
        subject: `Bienvenue sur AGORA, ${user.username} 🔥`,
        html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #111827; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td align="center">
        <!-- Logo/Header -->
        <h1 style="color: #facc15; margin: 0 0 30px 0; font-size: 32px; font-weight: 800;">
          AGORA ⚡
        </h1>
        
        <!-- Main Content -->
        <div style="background: #1f2937; border-radius: 16px; padding: 40px; text-align: left;">
          <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">
            Bienvenue, ${user.username} !
          </h2>
          
          <p style="color: #9ca3af; line-height: 1.6; margin: 0 0 20px 0;">
            Tu fais maintenant partie de la communauté AGORA, la plateforme où chaque voix compte.
          </p>
          
          <p style="color: #9ca3af; line-height: 1.6; margin: 0 0 30px 0;">
            Ici, tu peux :
          </p>
          
          <ul style="color: #9ca3af; line-height: 1.8; margin: 0 0 30px 0; padding-left: 20px;">
            <li><strong style="color: #facc15;">PULSE</strong> — Suivre l'actualité en temps réel</li>
            <li><strong style="color: #facc15;">SAVOIR</strong> — Apprendre avec nos tutoriels</li>
            <li><strong style="color: #facc15;">AVIS</strong> — Donner ton avis sur tout</li>
            <li><strong style="color: #facc15;">PLACE</strong> — Trouver des opportunités</li>
            <li><strong style="color: #facc15;">FORUM</strong> — Participer aux débats</li>
          </ul>
          
          <p style="color: #9ca3af; line-height: 1.6; margin: 0 0 30px 0;">
            C'est le moment de faire ton premier post et de rejoindre la conversation !
          </p>
          
          <!-- CTA Button -->
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td align="center">
                <a href="${frontendUrl}/pulse" style="display: inline-block; background: #facc15; color: #111827; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px;">
                  Découvrir les dernières actus →
                </a>
              </td>
            </tr>
          </table>
        </div>
        
        <!-- Footer -->
        <p style="color: #6b7280; font-size: 14px; margin: 30px 0 0 0;">
          — L'équipe AGORA<br/>
          <span style="font-size: 12px; color: #4b5563;">
            La plateforme où chaque voix compte
          </span>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
        `,
      });

      this.logger.log(`[Mail] Email de bienvenue envoyé à ${user.email}`);
    } catch (error) {
      // Ne jamais bloquer l'inscription si l'email échoue
      this.logger.warn(
        `[Mail] Échec envoi email de bienvenue à ${user.email}: ${error}`,
      );
    }
  }

  /**
   * Confirme une inscription à la newsletter du footer.
   * Lancé après enregistrement en base ; l'appelant gère déjà l'échec SMTP
   * (l'abonnement ne doit pas dépendre de l'email).
   */
  async sendNewsletterConfirmation(email: string): Promise<void> {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    await this.mailerService.sendMail({
      to: email,
      subject: `Inscription confirmée — la newsletter AGORA ⚡`,
      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #111827; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td align="center">
        <h1 style="color: #facc15; margin: 0 0 30px 0; font-size: 32px; font-weight: 800;">
          AGORA ⚡
        </h1>

        <div style="background: #1f2937; border-radius: 16px; padding: 40px; text-align: left;">
          <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">
            C'est noté !
          </h2>

          <p style="color: #9ca3af; line-height: 1.6; margin: 0 0 20px 0;">
            <strong style="color: #ffffff;">${email}</strong> recevra chaque semaine le meilleur de
            AGORA : l'actualité (PULSE), les tutoriels (SAVOIR) et les grands débats (FORUM).
          </p>

          <p style="color: #9ca3af; line-height: 1.6; margin: 0 0 30px 0;">
            En attendant, le site t'est ouvert.
          </p>

          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td align="center">
                <a href="${frontendUrl}" style="display: inline-block; background: #facc15; color: #111827; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px;">
                  Aller sur AGORA →
                </a>
              </td>
            </tr>
          </table>
        </div>

        <p style="color: #6b7280; font-size: 14px; margin: 30px 0 0 0;">
          — L'équipe AGORA<br/>
          <span style="font-size: 12px; color: #4b5563;">
            Tu recevras uniquement des emails liés à la newsletter. Pas de revente d'adresse.
          </span>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
    });
    this.logger.log(`[Mail] Confirmation newsletter envoyée à ${email}`);
  }

  /**
   * Envoie un email d'invitation à un nouvel utilisateur
   */
  async sendInvite(invite: InviteUser): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: invite.email,
        subject: `Tu as été invité à rejoindre AGORA 🎉`,
        html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #111827; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td align="center">
        <!-- Logo/Header -->
        <h1 style="color: #facc15; margin: 0 0 30px 0; font-size: 32px; font-weight: 800;">
          AGORA ⚡
        </h1>
        
        <!-- Main Content -->
        <div style="background: #1f2937; border-radius: 16px; padding: 40px; text-align: left;">
          <h2 style="color: #ffffff; margin: 0 0 20px 0; font-size: 24px;">
            Tu as été invité !
          </h2>
          
          <p style="color: #9ca3af; line-height: 1.6; margin: 0 0 20px 0;">
            <strong style="color: #ffffff;">${invite.invitedBy}</strong> t'a invité à rejoindre AGORA.
          </p>
          
          <p style="color: #9ca3af; line-height: 1.6; margin: 0 0 30px 0;">
            AGORA c'est la plateforme où chaque voix compte. Rejoins-nous pour :
          </p>
          
          <ul style="color: #9ca3af; line-height: 1.8; margin: 0 0 30px 0; padding-left: 20px;">
            <li>Découvrir l'actualité en temps réel</li>
            <li>Apprendre avec nos tutoriels</li>
            <li>Donner ton avis sur tout</li>
            <li>Participer à des débats passionnants</li>
          </ul>
          
          <!-- CTA Button -->
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td align="center">
                <a href="${invite.inviteUrl}" style="display: inline-block; background: #facc15; color: #111827; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px;">
                  Créer mon compte →
                </a>
              </td>
            </tr>
          </table>
          
          <p style="color: #6b7280; font-size: 12px; margin: 20px 0 0 0;">
            Cette invitation expire dans 7 jours.
          </p>
        </div>
        
        <!-- Footer -->
        <p style="color: #6b7280; font-size: 14px; margin: 30px 0 0 0;">
          — L'équipe AGORA<br/>
          <span style="font-size: 12px; color: #4b5563;">
            La plateforme où chaque voix compte
          </span>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
        `,
      });

      this.logger.log(`[Mail] Email d'invitation envoyé à ${invite.email}`);
    } catch (error) {
      this.logger.error(
        `[Mail] Échec envoi email d'invitation à ${invite.email}:`,
        error,
      );
      throw error;
    }
  }
}
