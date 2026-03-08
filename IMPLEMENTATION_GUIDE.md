# AGORA Platform Implementation Guide

## What Has Been Completed ✅

### Database Layer
- **Schema files created** in `src/db/schema/` with all new tables and columns
- All enums defined: `reliabilityVoteType`, `emotionalReactionType`, `difficultyLevel`, `newsletterFrequency`
- Updated tables: users, articles, annonces
- New tables: reliability_votes, verdict_votes, difficulty_votes, emotional_reactions, dossiers, dossier_articles, annonce_reviews, hall_of_fame_archives, newsletter_subscribers

### Backend Services (NestJS)
- **Engagement Module** (`src/modules/engagement/`) created with:
  - Full service layer with business logic for all voting features
  - REST controllers with proper authentication guards
  - Data Transfer Objects (DTOs) for type safety
  - Automatic score calculation and badge assignment on votes

### Frontend Components
- **ThermoVérite** (#12): Reliability voting with 3-state voting (fiable/douteux/faux)
- **DifficultyVote** (#20): 3-level difficulty assessment
- **ScoreBadge**: Visual score display with badge unlocking
- **UserBadges**: Complete badge grid with tooltips
- **CredibilityScore**: Credibility gauge for authors

## What You Need to Do Next

### 1. Database Migration (CRITICAL)
Run this in the agora-api directory:
```bash
cd agora-api
npx drizzle-kit push
```

This applies all schema changes to your database.

### 2. Integrate Existing Components into Pages

**For Pulse Articles (#12 - Thermometer):**
```tsx
// In app/pulse/[slug]/page.tsx
import { ThermoVérite } from '@/components/article/ThermoVérite';

// Add after title:
<ThermoVérite articleId={article.id} />
```

**For Tutorial Articles (#20 - Difficulty):**
```tsx
// In app/savoir/[slug]/page.tsx
import { DifficultyVote } from '@/components/article/DifficultyVote';

// Add under title:
<DifficultyVote articleId={article.id} />
```

**For Profile Pages (#15-16 - Score & Badges):**
```tsx
// In app/profil/[username]/page.tsx
import { ScoreBadge } from '@/components/reputation/ScoreBadge';
import { UserBadges } from '@/components/reputation/UserBadges';

// In profile section:
<ScoreBadge score={user.score} badges={user.badges} />
<UserBadges badges={user.badges} score={user.score} />
```

### 3. Remaining Priority 2 Features

**#14 - Verdict of the People:**
- Component already exists, needs integration into articles with verdictQuestion
- Add to article pages: `<VerdictDuPeuple articleId={article.id} />`

**#18 - Confrontation:**
- Create `src/components/article/Confrontation.tsx` with split layout
- Integrate into `app/avis/[slug]/page.tsx`

**#25 - Emotional Reactions:**
- The ArticleReactions component exists but needs updating for new emotional types
- Replace emoji set: ['🤯', '🔥', '😒', '🧐'] for mindblown/hot/skeptical/confused

### 4. Priority 3 Features

**#21 - Dossiers:**
```bash
# Create dossier module
mkdir src/modules/dossiers
# Create: dossiers.controller.ts, dossiers.service.ts, dossiers.module.ts
# Create: app/dossiers/page.tsx, app/dossiers/[slug]/page.tsx
```

**#22 - Newsletter:**
```bash
# Create newsletter module with @Cron scheduled job
# UI: src/components/newsletter/NewsletterPreferences.tsx
```

**#23 - Hall of Fame:**
- Create `app/hall-of-fame/page.tsx` with tabs (week/month/alltime)
- Query `/api/hall-of-fame` endpoint

**#24 - Evening Mode:**
```tsx
// Modify src/context/ThemeContext.tsx
// Add: detectEveningMode() based on local time >= 20h or <= 6h
// CSS: Add :root.mode-soiree { --primary: violet-400 }
```

**#26 - Annonce Reviews:**
```bash
# Create annonce-reviews module
# Create review form component
```

**#27 - Personalized Feed:**
```bash
# Create feed module with GET /feed/personalized endpoint
# UI: Add preference selector in profile
```

### 5. Add Header Integration

Update your Header component to display:
```tsx
<ScoreBadge score={currentUser.score} size="sm" badges={currentUser.badges} />
```

## Testing the Implementation

### Test Reliability Voting:
```bash
# Terminal 1 - Start API
cd agora-api
npm run start:dev

# Terminal 2 - Test endpoint
curl -X POST http://localhost:3001/articles/1/reliability \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"vote": "fiable"}'
```

### Test from Frontend:
```bash
# Navigate to any article with new components
# Try voting and see real-time updates
```

## Database Queries to Test Setup

```sql
-- Check schema
\dt -- list tables in PostgreSQL
SELECT * FROM articles LIMIT 1; -- should show new columns
SELECT * FROM users LIMIT 1; -- should show score, badges, newsletter fields

-- Test triggers
SELECT * FROM reliability_votes LIMIT 1;
SELECT * FROM emotional_reactions LIMIT 1;
```

## Key Points to Remember

1. **Authentication**: All voting endpoints require JWT auth guard
2. **Score System**: Points are awarded automatically:
   - Voting thermometer/verdict/difficulty: +1 point each
   - Voting emotional reaction: counted but check if separate point
   - Badges auto-unlock based on score thresholds

3. **Database**: All new tables have UNIQUE constraints on (articleId/articleId, userId) to prevent duplicate votes

4. **API Response Format**: All endpoints follow pattern:
   ```json
   {
     "score": 75,
     "votes": 42,
     "userVote": "fiable",
     "total": 100,
     "percentOui": 65
   }
   ```

## Troubleshooting

**"Module not found: engagement"**
- Ensure EngagementModule is imported in app.module.ts ✓ (Already done)

**"Cannot find reliabilityVotes table"**
- Run `npx drizzle-kit push` to apply migrations

**Votes not calculating correctly**
- Check that service methods `recalculateReliabilityScore` etc. are running
- Verify database foreign keys are set up correctly

**Badges not unlocking**
- Check `addUserScore` method is being called
- Verify score thresholds in BADGE_CONFIG match database expectations

## Next Steps (Priority Order)

1. ✅ Run `drizzle-kit push` to deploy database
2. ✅ Test endpoints with curl/Postman
3. ✅ Integrate components into article pages
4. ✅ Test UI interactions
5. ⏳ Implement remaining Priority 2 features (#14, #18, #25)
6. ⏳ Build Priority 3 features
7. ⏳ Add Priority 4 protection features

Good luck! The foundation is solid - just need to wire everything together. 🚀
