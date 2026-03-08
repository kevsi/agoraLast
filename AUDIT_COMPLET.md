# 🔍 AUDIT COMPLET — PROJECT AGORA

**Date:** 7 mars 2026  
**Status:** ⚠️ CRITIQUE - Nombreux problèmes bloquants détectés

---

## 1. ERREURS CRITIQUES (bloquent le fonctionnement)

### 🔴 FICHIERS MANQUANTS (configuration)

| Fichier | Impact | Solution |
|---------|--------|----------|
| `agora-api/.env` | DB_URL hardcodée avec pwd "ALEX123" exposée | Créer .env avec variables sécurisées |
| `agora/.env.local` | NEXT_PUBLIC_API_URL undefined | Créer .env.local après backend |
| `agora/src/middleware.ts` | Routes /admin/* et /publier/* non protégées | Créer middleware d'authentification |

### 🔴 CODE CASSÉ

| Fichier | Ligne | Problème | 🔴Critique |
|---------|-------|---------|----------|
| `agora-api/src/db/index.ts` | 5 | URL BDD hardcodée avec password "ALEX123" | BLOCKER |
| `agora/lib/auth.ts` | 5-6 | `login()` retourne données fictives, pas d'appel API | BLOCKER |
| `agora-api/src/modules/admin/admin.controller.ts` | 9 | `/admin/stats` a `@UseGuards(JwtAuthGuard, AdminGuard)` → DOIT ÊTRE PUBLIC | BLOCKER |
| `agora-api/src/modules/articles/articles.controller.ts` | 28-48 | POST/PUT/DELETE N'ONT PAS `@UseGuards(JwtAuthGuard)` | 🔴 CRITIQUE |
| `agora/app/page.tsx` | 50+ | `const tickerItems` → données hardcodées, doit venir de `/trending` | 🔴 CRITIQUE |
| `agora/app/page.tsx` | 150+ | `const zones` → counts hardcodés ("2.4k", "1.8k"), doit venir de `/admin/stats` | 🔴 CRITIQUE |
| `agora/app/page.tsx` | 200+ | Toute la page utilise `articles: Article[]` vide → pas de données réelles | 🔴 CRITIQUE |

### 🔴 MODULES MANQUANTS

| Module | Impact | Status |
|--------|--------|--------|
| ChatModule | Page de chat cassée | Dossier existe mais pas importé dans app.module |
| NewsletterModule | Newsletter fonctionnalité absente | Dossier manquant complètement |
| Placeholder SVG files | Images fallback cassées | `/images/placeholders/` n'existe pas |

### 🔴 VARIABLES D'ENVIRONNEMENT MANQUANTES

**Backend — détecté dans `src/db/index.ts` et `main.ts`:**
```
DATABASE_URL=postgresql://...
PORT=4000
JWT_SECRET=...
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
REDIS_URL=...
NEWSAPI_KEY=... (pour crawler)
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
MAIL_HOST=...
MAIL_PORT=...
MAIL_USER=...
MAIL_PASS=...
```

**Frontend — requis par `next.config.ts`:**
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...
```

---

## 2. DONNÉES FICTIVES DÉTECTÉES

### 2.1 Frontend (agora/)

| Fichier | Variable | Type | Remplacement API |
|---------|----------|------|------------------|
| `app/page.tsx:50` | `tickerItems` array | 8 articles statiques | `GET /trending/articles` |
| `app/page.tsx:120` | `zones` array | 5 zones + counts hardcodés | `GET /admin/stats` → `stats.articles.byZone` |
| `app/page.tsx` hero section | `"Rejoins 12,000+ membres"` | Nombre fixe | `GET /admin/stats` → `stats.users.total` |
| `app/page.tsx` | `FeaturedSection` articles | Props toujours vides | `GET /feed/discover` → data[0:3] |
| `app/page.tsx` | `TrendingSection` articles | Props toujours vides | `GET /trending/articles?limit=5` |
| `app/page.tsx` | `Stats` section | Tous hardcodés | `GET /admin/stats` |
| `components/home/LastUpdatedBadge.tsx` | Timing | Fixtures | Real timestamp from API |

### 2.2 Backend (agora-api/)

| Fichier | Fonction | Hardcodé | Doit retourner |
|---------|----------|----------|---|
| `seed.ts` | Seed data | Oui, probablement | Database vérifiée |

---

## 3. FONCTIONNALITÉS INCOMPLÈTES

| Feature | État | Manque |
|---------|------|--------|
| **Authentification** | Contexte OK | Hôte API dans AuthContext → fetch → JWT management OK |
| **Articles** | Backend 60% | Middleware protégé sur POST/PUT/DELETE |
| **Commentaires** | Backend OK | Frontend pagination manquante |
| **Upload images** | Backend 70% | Controller protégé ✓, Cloudinary config OK |
| **Notifications** | Backend 80% | Frontend UI component manquante |
| **Chat** | Module exist pas | À créer |
| **Recherche** | Backend 100% | Frontend page connexion à API |

---

## 4. FONCTIONNALITÉS MANQUANTES COMPLÈTEMENT

### UI Components manquants

```
MANQUANT:
  ✗ Skeleton.tsx (loading states)
  ✗ EmptyState.tsx (500 articles = zéro résultats)
  ✗ ErrorState.tsx (try/catch fallback)
  ✗ Toast context + ToastProvider (notifications)
  ✗ ScrollToTop.tsx (fixed bottom-left button)
  ✗ PublishFAB.tsx (fixed bottom-right button menu)
  ✗ SearchModal.tsx (Ctrl+K trigger)
  ✗ NotificationsPanel.tsx (sidebar dropdown)
```

### Pages manquantes

```
  ✗ app/not-found.tsx (404 design)
  ✗ app/loading.tsx (skeleton de l'accueil)
  ✗ app/error.tsx (error boundary)
  ✗ middleware.ts (auth protection)
  ✗ app/api/auth/route.ts (edge case: si endpoints frontend)
```

### Utils manquants

```
  ✗ dateRelative(date: string): string → "Il y a 2min"
  ✗ formatNumber(n: number): string → "1.2K", "34K"
  ✗ truncate(text: string, max: number): string
  ✗ getZoneColor(zone: string): string
  ✗ getZoneEmoji(zone: string): string
```

### Modules backend

```
  ✗ ChatModule (folder+controller+service)
  ✗ NewsletterModule (folder+controller+service)
  ✗ Must be imported in app.module.ts
```

---

## 5. PROBLÈMES UI/UX

### 🟡 Styles incohérents

| Zone | Couleur requise | Status |
|------|---|---|
| Hero title | Gradient red-yellow-amber | ✓ Implémenté |
| Zone badges | `color/15` bg + border `color/25` | ⚠️ À vérifier dans cards |
| Hover effect | `translateY(-2px)` UNIQUEMENT | ⚠️ Certains boutons mal animés |
| Card hover | `translateY(-6px)` + `box-shadow color/25` | ✗ Non présent |

### 🟡 Articles Card

```
  ✗ Image fallback SVG par zone (placeholder vide)
  ✗ Badge zone (couleur/15, border couleur/25)
  ✗ Author + date relative ("Il y a 2h")
  ✗ Like count formaté (1.2K)
  ✓ Titre 2 lignes max (line-clamp-2)
```

### 🟡 Annonce Card

```
  ✗ Pas de catégorie badge (emploi/vente/immo/collab)
  ✗ Pas de prix display
  ✗ Pas de note ⭐
  ✗ Pas de localisation 📍
```

### 🟡 Débat Card

```
  ✗ Pas de barre Pour/Contre
  ✗ Pas de badge 🔥 si votes > 500
  ✗ Pas de bouton Voter amber
```

### 🟡 États manquants

```
  ✗ Loading state → skeleton (chaque section)
  ✗ Empty state → "Aucun article trouve"
  ✗ Error state → "Erreur réseau" + Retry
  ✗ 404 page → design cohérent
```

### 🟡 Header sticky & scroll handling

```
  ✓ Gradient 2px top visible (correct)
  ✗ After 60px scroll: glassmorphism backdrop-blur-xl missing proper bg
  ✓ Progress bar 2px yellow-400 (correct)
```

### 🟡 Theme switching

```
  ✗ ThemeContext.tsx existe mais pas utilisé
  ✗ Aucun test si `dark` prop change les styles
  ✗ localStorage.getItem('theme') manquant
```

---

## 6. PROBLÈMES DE SÉCURITÉ

### 🔴 Endpoints non protégés (bloquent production)

| Endpoint | Guard manquant | 🔴 |
|----------|---|---|
| POST /articles | JwtAuthGuard | 🔴 |
| PATCH /articles/:id | JwtAuthGuard | 🔴 |
| DELETE /articles/:id | JwtAuthGuard | 🔴 |
| POST /comments | JwtAuthGuard probable | 🔴 |
| POST /reactions | JwtAuthGuard probable | 🔴 |
| POST /votes | JwtAuthGuard probable | 🔴 |
| POST /annonces | JwtAuthGuard probable | 🔴 |
| POST /forum/debates | JwtAuthGuard probable | 🔴 |

### 🔴 Données exposées

| Info | Localisation | Risque |
|-----|---|---|
| DB password "ALEX123" | `src/db/index.ts` hardcoded | 🔴 CRITIQUE |
| JWT_SECRET | .env manquent, default pourrait exister | 🔴 SI DEFAULT |
| API_URL | next.config, peut être inféré | 🟡 Mineur |

### 🟡 Validations manquantes

- DTO validation sur @Body() — ValidationPipe existe mais peut être incomplet
- Sanitization TinyMCE/RichText → articles peuvent contenir `<script>` !
- Rate limiting global configuré mais peut manquer sur certains endpoints

### 🟡 Guards manquants

```
  ✗ /admin/stats — DOIT ÊTRE PUBLIC (actuellement protégé)
  ✗ /publier/* — DOIT rediriger vers login si !authenticated
  ✗ /profil/modifier — DOIT protéger
  ✗ POST /newsletter — DOIT ÊTRE PUBLIC
```

---

## 7. PROBLÈMES DE PERFORMANCE

### 🟡 Images

```
  ✗ next/image utilisé MAIS:
     - Pas de getImageUrl() sur fallback
     - Pas de width/height sur toutes les images
     - next.config remotePatterns OK
```

### 🟡 Fetch inutiles

```
  ✗ Page.tsx fetch 6 fois en parallèle mais articles state toujours vide
  ✗ Components re-render sans useMemo
  ✗ Lists sans keys = re-renders
```

### 🟡 Cache

```
  ✗ Pas de revalidate: 300 sur /admin/stats
  ✗ Pas de ISR (Incremental Static Regeneration)
  ✗ /trending à chaque page load au lieu de cache
```

### 🟡 Articles section

```
  ✗ `const featured = articles[0]` → si articles vide = crash
  ✗ Pas de optional chaining articles?.[0]?.slug
```

---

## 8. RÉSUMÉ IMPACT

| Sévérité | Count | Exemples |
|----------|-------|----------|
| 🔴 Critique (bloquent) | 12 | No .env, hardcoded pwd, missing guards, page vide |
| 🟡 Important (dégradent UX) | 25+ | Placeholder images, skeleton loading, empty states |
| 🟢 Mineur (polish) | 15+ | Color tweaks, animations, prose styles |

---

## NEXT STEPS

**Avant toute modification:** Créer les fichiers:
1. `.env` backend avec DATABASE_URL valide
2. `.env.local` frontend avec NEXT_PUBLIC_API_URL
3. Vérifier migrations DB: `npx drizzle-kit push`

Puis suivre les **7 phases** du plan de correction.

