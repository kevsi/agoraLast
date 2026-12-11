import { IsEmail, MaxLength } from 'class-validator';

/**
 * Corps de POST /newsletter. Le champ `email` est l'unique donnée
 * collectée par le formulaire du footer — whitelist active (ValidationPipe
 * global, forbidNonWhitelisted), tout champ supplémentaire est rejeté.
 */
export class SubscribeNewsletterDto {
  @IsEmail({}, { message: 'Adresse email invalide' })
  @MaxLength(255)
  email: string;
}
