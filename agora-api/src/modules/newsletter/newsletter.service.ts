import { Injectable, Logger } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from '../../db';
import { newsletterSubscribers } from '../../db/schema';
import { MailService } from '../mail/mail.service';

export type SubscriptionStatus = 'created' | 'reactivated' | 'already';

export interface SubscribeResult {
  status: SubscriptionStatus;
  /** false quand l'envoi du mail de confirmation a échoué (SMTP indisponible) :
   * l'abonnement est quand même enregistré, le client peut en informer. */
  emailSent: boolean;
}

/**
 * Gestion des abonnés à la newsletter du footer. Le schéma
 * `newsletter_subscribers` (email unique, zones, fréquence) existait déjà ;
 * ce service le branche sur un endpoint public avec réactivation d'un
 * abonnement précédemment désactivé plutôt qu'une erreur de doublon.
 */
@Injectable()
export class NewsletterService {
  private readonly logger = new Logger(NewsletterService.name);

  constructor(private readonly mailService: MailService) {}

  async subscribe(email: string): Promise<SubscribeResult> {
    const normalized = email.trim().toLowerCase();
    const existing = await db
      .select()
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, normalized))
      .limit(1);

    let status: SubscriptionStatus;
    if (existing.length > 0) {
      if (existing[0].isActive) {
        // Idempotent : une seconde inscription ne duplique pas la ligne.
        return { status: 'already', emailSent: false };
      }
      await db
        .update(newsletterSubscribers)
        .set({ isActive: true, updatedAt: new Date() })
        .where(eq(newsletterSubscribers.email, normalized));
      status = 'reactivated';
    } else {
      await db
        .insert(newsletterSubscribers)
        .values({ email: normalized })
        .onConflictDoNothing();
      status = 'created';
    }

    const emailSent = await this.sendConfirmation(normalized);
    this.logger.log(
      `[Newsletter] ${status} : ${normalized} (email envoyé : ${emailSent})`,
    );
    return { status, emailSent };
  }

  /**
   * L'échec SMTP ne doit jamais rejeter l'abonnement : la ligne est la
   * source de vérité, l'email n'est qu'une confirmation.
   */
  private async sendConfirmation(email: string): Promise<boolean> {
    try {
      await this.mailService.sendNewsletterConfirmation(email);
      return true;
    } catch {
      this.logger.warn(
        `[Newsletter] email de confirmation non envoyé à ${email}`,
      );
      return false;
    }
  }
}
