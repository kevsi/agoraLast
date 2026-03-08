# AGORA Features Quick Reference

## API Endpoints

### #12 Thermometer of Truth (Reliability Voting)
```
POST /articles/:id/reliability
Body: { vote: "fiable" | "douteux" | "faux" }
Response: { score: number, votes: number, userVote: string }

GET /articles/:id/reliability
Response: { score: number, votes: number, userVote: string | null }
```

### #14 Verdict of the People
```
POST /articles/:id/verdict
Body: { choice: "oui" | "non" }
Response: { question: string, oui: number, non: number, total: number, userVote: string, percentOui: number, percentNon: number }

GET /articles/:id/verdict
Response: [same as above]
```

### #20 Difficulty Level
```
POST /articles/:id/difficulty
Body: { level: "debutant" | "intermediaire" | "avance" }
Response: { level: string, votes: number, userVote: string, distribution: {debutant: n, intermediaire: n, avance: n} }

GET /articles/:id/difficulty
Response: [same as above]
```

### #25 Emotional Reactions
```
POST /articles/:id/reactions/emotional
Body: { reactionType: "mindblown" | "hot" | "skeptical" | "confused" }
Response: { mindblown: number, hot: number, skeptical: number, confused: number, total: number, userReaction: string, dominantReaction: string }

GET /articles/:id/reactions/emotional
Response: [same as above]
```

## Frontend Components

### ScoreBadge
```tsx
import { ScoreBadge } from '@/components/reputation/ScoreBadge';

<ScoreBadge 
  score={user.score} 
  badges={user.badges}
  size="md" // 'sm' | 'md' | 'lg'
/>
```

### UserBadges
```tsx
import { UserBadges } from '@/components/reputation/UserBadges';

<UserBadges 
  badges={user.badges}
  score={user.score}
/>
```

### CredibilityScore
```tsx
import { CredibilityScore } from '@/components/reputation/CredibilityScore';

<CredibilityScore 
  score={author.credibilityScore}
  size="md" // 'sm' | 'md' | 'lg'
/>
```

### DifficultyVote
```tsx
import { DifficultyVote } from '@/components/article/DifficultyVote';

<DifficultyVote articleId={article.id} />
```

### ThermoVérite
```tsx
import { ThermoVérite } from '@/components/article/ThermoVérite';

<ThermoVérite articleId={article.id} />
```

## Scoring System

Points awarded automatically:
- Publish article: +10
- Receive like: +2
- Receive comment: +1
- Comment liked: +3
- Vote thermometer: +1
- Vote verdict: +1
- Vote difficulty: +1
- Forum argument liked: +3
- React emotionally: (counted separately)

## Badge Unlock Thresholds

| Badge | Requirement | Emoji |
|-------|-------------|-------|
| Nouveau | Score >= 10 | 🌱 |
| Contributeur | Score >= 50 | ✍️ |
| Actif | Score >= 150 | ⚡ |
| Expert | Score >= 300 | 🎯 |
| Légende | Score >= 500 | 👑 |
| Auteur | 1st article | 📝 |
| Prolifique | 10+ articles | 🔥 |
| Populaire | 50+ votes received | ⭐ |
| Viral | Article in trending | 🚀 |

## Credibility Score Ranges

| Range | Label | Indicator |
|-------|-------|-----------|
| 80-100 | Très fiable | ✅ Green |
| 60-79 | Fiable | 👍 Blue |
| < 60 | À vérifier | ⚠️ Orange |

Score weighted by: fiable=100, douteux=50, faux=0 → average

## Database Schema

### users table additions
- score (integer, default 0)
- credibilityScore (integer, default 0)
- badges (text[], default [])
- newsletterZones (text[], default [])
- newsletterFrequency (enum, default 'hebdo')
- preferredZones (text[], default [])
- preferredCategories (text[], default [])

### articles table additions
- reliabilityScore (integer, default 0)
- reliabilityVotes (integer, default 0)
- verdictQuestion (text, nullable)
- verdictOui (integer, default 0)
- verdictNon (integer, default 0)
- confrontationType (boolean, default false)
- confrontationAuthor2Id (int, FK users)
- confrontationContent2 (text, nullable)
- confrontationResult (varchar, nullable)
- difficultyLevel (enum, nullable)
- difficultyVotes (integer, default 0)

### New tables
- reliability_votes (articleId, userId, vote, createdAt, unique(articleId, userId))
- verdict_votes (articleId, userId, choice, createdAt, unique(articleId, userId))
- difficulty_votes (articleId, userId, level, createdAt, updatedAt, unique(articleId, userId))
- emotional_reactions (articleId, userId, reactionType, createdAt, updatedAt, unique(articleId, userId))
- dossiers (id, title, slug, description, coverEmoji, tags[])
- dossier_articles (dossierId, articleId, order, unique(dossierId, articleId))
- annonce_reviews (annonceId, reviewerId, rating, comment, unique(annonceId, reviewerId))
- hall_of_fame_archives (category, title, targetId, targetType, score, period, rank)
- newsletter_subscribers (email, zones[], frequency, isActive)

## File Structure

```
agora-api/
├── src/db/schema/
│   ├── users.schema.ts ✅
│   ├── articles.schema.ts ✅
│   ├── annonces.schema.ts ✅
│   ├── reliability-votes.schema.ts ✅
│   ├── verdict-votes.schema.ts ✅
│   ├── difficulty-votes.schema.ts ✅
│   ├── emotional-reactions.schema.ts ✅
│   ├── dossiers.schema.ts ✅
│   ├── dossier-articles.schema.ts ✅
│   ├── annonce-reviews.schema.ts ✅
│   ├── hall-of-fame-archives.schema.ts ✅
│   ├── newsletter-subscribers.schema.ts ✅
│   └── index.ts ✅
├── src/modules/engagement/
│   ├── engagement.service.ts ✅
│   ├── engagement.controller.ts ✅
│   ├── engagement.module.ts ✅
│   └── dto/ ✅
│       ├── reliability-vote.dto.ts
│       ├── verdict-vote.dto.ts
│       ├── difficulty-vote.dto.ts
│       └── emotional-reaction.dto.ts

agora/
├── components/
│   ├── article/
│   │   ├── ThermoVérite.tsx ✅
│   │   ├── DifficultyVote.tsx ✅
│   │   └── VerdictDuPeuple.tsx (exists, integrate)
│   └── reputation/
│       ├── ScoreBadge.tsx ✅
│       ├── UserBadges.tsx ✅
│       └── CredibilityScore.tsx ✅
```

## Integration Checklist

- [ ] Run `npx drizzle-kit push` in agora-api
- [ ] Test endpoints with curl/Postman
- [ ] Add ThermoVérite to Pulse articles
- [ ] Add DifficultyVote to Savoir articles  
- [ ] Add ScoreBadge to header
- [ ] Add UserBadges to profile
- [ ] Add CredibilityScore to author bio
- [ ] Test voting functionality
- [ ] Verify score calculations
- [ ] Check badge unlocking

## Common Errors & Solutions

**Error: Cannot find table**
→ Run `npx drizzle-kit push`

**Error: User 'none' has no permissions**
→ Check database credentials in drizzle.config.ts

**Error: Vote not recorded**
→ Verify JWT token is valid and user is authenticated

**Score not increasing**
→ Check addUserScore method is being called after each vote

**Component not rendering**
→ Verify article has required data (id, author, etc.)
→ Check console for API errors

## Performance Tips

1. Cache badge configurations
2. Debounce vote submissions
3. Use optimistic updates for UI
4. Index frequently queried columns: (articleId, userId)
5. Aggregate scores in background job (not on every vote)

## Security Considerations

✅ JWT auth guard on all vote endpoints
✅ One vote per user per article (database unique constraint)
✅ HTML sanitization on content
✅ Rate limiting on vote endpoints
⏳ Need: CSRF protection
⏳ Need: Vote manipulation detection

## Next Phase Features

After completing #12-#32, consider:
- User reputation decay over time
- Community flagging for fake votes
- Trending algorithm refinement
- Newsletter A/B testing
- Advanced analytics dashboard
