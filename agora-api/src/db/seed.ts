import { db } from './index';
import { users, articles, annonces, debates, debateArguments, comments } from './schema';
import * as fs from 'fs';
import * as path from 'path';
import * as bcrypt from 'bcryptjs';

// Types for seed data
interface UserSeed {
  username: string;
  email: string;
  password: string;
  role: string;
  bio: string;
  reputation: number;
  createdAt: string;
}

interface ArticleSeed {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  zone: string;
  category: string;
  authorName: string;
  readTime: string;
  createdAt: string;
}

interface AnnonceSeed {
  title: string;
  description: string;
  category: string;
  location: string;
  price: string | null;
  currency: string;
  contact: string;
  authorName: string;
  createdAt: string;
}

interface DebatSeed {
  title: string;
  slug: string;
  description: string;
  category: string;
  authorName: string;
  createdAt: string;
  arguments: Array<{
    side: string;
    content: string;
    authorName: string;
    votes: number;
  }>;
}

interface CommentSeed {
  content: string;
  authorName: string;
  targetType: string;
  targetSlug: string;
  createdAt: string;
}

interface ChaosBoardSeed {
  title: string;
  description: string;
  authorName: string;
  votes: number;
  createdAt: string;
}

async function readJsonFile<T>(filename: string): Promise<T[]> {
  const filePath = path.join(__dirname, 'seeds', filename);
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data) as T[];
}

async function seed() {
  try {
    console.log('🌱 Démarrage du seed AGORA...\n');

    // 1. Vérifier si les tables sont déjà peuplées
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      console.log('⚠️ Les données existent déjà. Skipping seed...');
      return;
    }

    // 2. Lire tous les fichiers seed
    console.log('📖 Lecture des fichiers seed...');
    const userSeeds = await readJsonFile<UserSeed>('users.json');
    const articleSeeds = await readJsonFile<ArticleSeed>('articles.json');
    const annonceSeeds = await readJsonFile<AnnonceSeed>('annonces.json');
    const debatSeeds = await readJsonFile<DebatSeed>('debats.json');
    const commentSeeds = await readJsonFile<CommentSeed>('comments.json');
    const chaosBoardSeeds = await readJsonFile<ChaosBoardSeed>('chaos_board.json');

    // 3. Créer les utilisateurs et mapper username -> userId
    console.log('👥 Création des utilisateurs...');
    const usernameToIdMap = new Map<string, number>();

    for (const userSeed of userSeeds) {
      const hashedPassword = await bcrypt.hash(userSeed.password, 10);
      
      const [insertedUser] = await db
        .insert(users)
        .values({
          username: userSeed.username,
          email: userSeed.email,
          password: hashedPassword,
          displayName: userSeed.username,
          bio: userSeed.bio,
          role: userSeed.role as any,
          reputation: userSeed.reputation,
          isVerified: true,
          isActive: true,
          createdAt: new Date(userSeed.createdAt),
          updatedAt: new Date(userSeed.createdAt),
        })
        .returning();
      
      usernameToIdMap.set(userSeed.username, insertedUser.id);
      console.log(`  ✓ Utilisateur créé: ${userSeed.username}`);
    }

    // 4. Créer les articles
    console.log('\n📰 Création des articles...');
    const slugToArticleIdMap = new Map<string, number>();

    for (const articleSeed of articleSeeds) {
      const authorId = usernameToIdMap.get(articleSeed.authorName) || usernameToIdMap.get('agora_admin')!;
      
      const [insertedArticle] = await db
        .insert(articles)
        .values({
          title: articleSeed.title,
          slug: articleSeed.slug,
          content: articleSeed.content,
          excerpt: articleSeed.excerpt,
          type: 'article' as any,
          zone: articleSeed.zone as any,
          status: 'published' as any,
          authorId,
          publishedAt: new Date(articleSeed.createdAt),
          createdAt: new Date(articleSeed.createdAt),
          updatedAt: new Date(articleSeed.createdAt),
        })
        .returning();
      
      slugToArticleIdMap.set(articleSeed.slug, insertedArticle.id);
    }
    console.log(`  ✓ ${articleSeeds.length} articles créés`);

    // 5. Créer les annonces
    console.log('\n🏪 Création des annonces...');
    const categoryMap: { [key: string]: string } = {
      'emploi': 'job',
      'job': 'job',
      'vente': 'sale',
      'sale': 'sale',
      'collaboration': 'collaboration',
      'immobilier': 'rent',
      'rent': 'rent',
    };

    for (const annonceSeed of annonceSeeds) {
      const authorId = usernameToIdMap.get(annonceSeed.authorName) || usernameToIdMap.get('agora_admin')!;
      const mappedCategory = categoryMap[annonceSeed.category.toLowerCase()] || 'other' as any;

      await db
        .insert(annonces)
        .values({
          title: annonceSeed.title,
          description: annonceSeed.description,
          category: mappedCategory,
          location: annonceSeed.location,
          price: annonceSeed.price || null,
          status: 'active' as any,
          authorId,
          contactEmail: annonceSeed.contact,
          isActive: true,
          createdAt: new Date(annonceSeed.createdAt),
          updatedAt: new Date(annonceSeed.createdAt),
        });
    }
    console.log(`  ✓ ${annonceSeeds.length} annonces créées`);

    // 6. Créer les débats avec arguments
    console.log('\n💬 Création des débats et arguments...');
    let totalArguments = 0;
    const slugToDebateIdMap = new Map<string, number>();

    for (const debatSeed of debatSeeds) {
      const authorId = usernameToIdMap.get(debatSeed.authorName) || usernameToIdMap.get('agora_admin')!;
      
      const [insertedDebate] = await db
        .insert(debates)
        .values({
          title: debatSeed.title,
          description: debatSeed.description,
          status: 'open' as any,
          authorId,
          pourCount: debatSeed.arguments.filter(a => a.side === 'pour').length,
          contreCount: debatSeed.arguments.filter(a => a.side === 'contre').length,
          createdAt: new Date(debatSeed.createdAt),
          updatedAt: new Date(debatSeed.createdAt),
        })
        .returning();

      slugToDebateIdMap.set(debatSeed.slug, insertedDebate.id);

      // Créer les arguments
      for (const argumentSeed of debatSeed.arguments) {
        const argAuthorId = usernameToIdMap.get(argumentSeed.authorName) || usernameToIdMap.get('agora_admin')!;
        
        await db
          .insert(debateArguments)
          .values({
            content: argumentSeed.content,
            side: argumentSeed.side as any,
            debateId: insertedDebate.id,
            authorId: argAuthorId,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        
        totalArguments++;
      }
    }
    console.log(`  ✓ ${debatSeeds.length} débats créés (${totalArguments} arguments)`);

    // 7. Créer les commentaires
    console.log('\n💭 Création des commentaires...');
    let createdComments = 0;

    for (const commentSeed of commentSeeds) {
      const authorId = usernameToIdMap.get(commentSeed.authorName) || usernameToIdMap.get('agora_admin')!;

      if (commentSeed.targetType === 'article') {
        const articleId = slugToArticleIdMap.get(commentSeed.targetSlug);
        if (articleId) {
          await db
            .insert(comments)
            .values({
              content: commentSeed.content,
              authorId,
              articleId,
              createdAt: new Date(commentSeed.createdAt),
              updatedAt: new Date(commentSeed.createdAt),
            });
          createdComments++;
        }
      }
    }
    console.log(`  ✓ ${createdComments} commentaires créés`);

    // 8. Les propositions Chaos Board
    console.log('\n🌀 Création des propositions Chaos Board...');
    for (const cbSeed of chaosBoardSeeds) {
      const authorId = usernameToIdMap.get(cbSeed.authorName) || usernameToIdMap.get('agora_admin')!;
      
      await db
        .insert(debates)
        .values({
          title: cbSeed.title,
          description: cbSeed.description,
          status: 'open' as any,
          authorId,
          createdAt: new Date(cbSeed.createdAt),
          updatedAt: new Date(cbSeed.createdAt),
        });
    }
    console.log(`  ✓ ${chaosBoardSeeds.length} propositions Chaos Board créées`);

    // 9. Résumé final
    console.log('\n═══════════════════════════════════════════════════════');
    console.log('✅ SEED COMPLÉTÉE AVEC SUCCÈS!\n');
    console.log('📊 Résumé:');
    console.log(`  ✅ ${userSeeds.length} utilisateurs créés`);
    console.log(`  ✅ ${articleSeeds.length} articles créés`);
    console.log(`  ✅ ${annonceSeeds.length} annonces créées`);
    console.log(`  ✅ ${debatSeeds.length} débats créés (avec ${totalArguments} arguments)`);
    console.log(`  ✅ ${createdComments} commentaires créés`);
    console.log(`  ✅ ${chaosBoardSeeds.length} propositions Chaos Board créées`);
    console.log('═══════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Erreur lors du seed:', error);
    throw error;
  }
}

// Exécuter le seed
seed()
  .then(() => {
    console.log('✨ Seed terminé avec succès!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seed échoué:', error);
    process.exit(1);
  });
