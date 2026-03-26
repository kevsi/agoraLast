import 'dotenv/config';
import { db } from '../db';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcryptjs';

// Parse command line arguments
const args = process.argv.slice(2);
const getArg = (name: string): string => {
  const arg = args.find((a) => a.startsWith(`--${name}=`));
  const value = arg ? arg.split('=')[1] : undefined;
  if (!value) {
    console.error(`Missing required argument: --${name}`);
    process.exit(1);
  }
  return value;
};

const username = getArg('username');
const email = getArg('email');
const password = getArg('password');

// Validate password strength
if (password.length < 12) {
  console.error('❌ Le mot de passe doit contenir au moins 12 caractères');
  process.exit(1);
}

if (!/[A-Z]/.test(password)) {
  console.error('❌ Le mot de passe doit contenir au moins une majuscule');
  process.exit(1);
}

if (!/[0-9]/.test(password)) {
  console.error('❌ Le mot de passe doit contenir au moins un chiffre');
  process.exit(1);
}

if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
  console.error(
    '❌ Le mot de passe doit contenir au moins un caractère spécial',
  );
  process.exit(1);
}

async function createAdmin() {
  try {
    // Check if email already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      console.error(`❌ Un utilisateur avec l'email ${email} existe déjà`);
      process.exit(1);
    }

    // Hash password with salt 12
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create admin user
    const [newUser] = await db
      .insert(users)
      .values({
        username: username,
        email: email,
        password: hashedPassword,
        role: 'admin',
        displayName: username,
        isVerified: true,
      })
      .returning({ id: users.id, email: users.email, role: users.role });

    console.log(`✅ Admin créé : ${username} (${email}) — accès total`);
    console.log(`⚠️  Garde ces identifiants en sécurité !`);
    console.log(`   Rôle: ${newUser.role}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur lors de la création de l'admin:", error);
    process.exit(1);
  }
}

createAdmin();
