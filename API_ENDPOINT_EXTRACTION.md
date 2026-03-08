# API Endpoint Extraction Report
**Generated:** 2026-03-08

---

## 1. API.TS EXPORTED FUNCTIONS & ENDPOINTS

### Auth API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| authAPI.register | /auth/register | POST | username, email, password | ✅ |
| authAPI.login | /auth/login | POST | email, password | ✅ |

### Users API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| usersAPI.getAll | /users | GET | ?page, ?limit | ✅ |
| usersAPI.getOne | /users/{id} | GET | id | ✅ |

### Articles API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| articlesAPI.getAll | /articles | GET | ?zone, ?page | ✅ |
| articlesAPI.getOne | /articles/slug/{slug} | GET | slug | ✅ |
| articlesAPI.create | /articles | POST | data object | ✅ |

### Comments API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| commentsAPI.getAll | /comments | GET | targetId, targetType, page, limit | ✅ |
| commentsAPI.getReplies | /comments/{id}/replies | GET | commentId | ✅ |
| commentsAPI.create | /comments | POST | content, targetId, targetType, ?parentId | ✅ |
| commentsAPI.update | /comments/{id} | PATCH | id, content | ✅ |
| commentsAPI.delete | /comments/{id} | DELETE | id | ✅ |
| commentsAPI.like | /comments/{id}/like | POST | id | ✅ |
| commentsAPI.unlike | /comments/{id}/like | DELETE | id | ✅ |
| commentsAPI.getByArticle | /comments | GET | ?targetId, ?targetType=article | ✅ Legacy |

### Avis API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| avisAPI.getChoices | /avis/{id}/choices | GET | articleId | ✅ |
| avisAPI.createChoices | /avis/{id}/choices | POST | articleId, data | ✅ |
| avisAPI.vote | /avis/{id}/vote | POST | articleId, choiceId | ✅ |
| avisAPI.getResults | /avis/{id}/results | GET | articleId | ✅ |

### Votes API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| votesAPI.vote | /votes | POST | targetId, targetType, value | ✅ |
| votesAPI.getByTarget | /votes/target/{targetId}/{targetType} | GET | targetId, targetType | ✅ |

### Reactions API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| reactionsAPI.react | /reactions | POST | targetId, targetType, type | ✅ |
| reactionsAPI.getByTarget | /reactions/target/{targetId}/{targetType} | GET | targetId, targetType | ✅ |

### Annonces API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| annoncesAPI.getAll | /annonces | GET | (none) | ✅ |
| annoncesAPI.getOne | /annonces/{id} | GET | id | ✅ |
| annoncesAPI.create | /annonces | POST | data object | ✅ |

### Forum API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| forumAPI.getDebates | /forum/debates | GET | ?page | ✅ |
| forumAPI.getOne | /forum/debates/{id} | GET | id | ✅ |
| forumAPI.getArguments | /forum/debates/{id}/arguments | GET | debateId | ✅ |
| forumAPI.createDebate | /forum/debates | POST | data object | ✅ |
| forumAPI.createArgument | /forum/arguments | POST | data object | ✅ |

### Trending API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| trendingAPI.getArticles | /trending/articles | GET | (none) | ✅ |
| trendingAPI.getDebates | /trending/debates | GET | (none) | ✅ |
| trendingAPI.getFeatured | /trending/featured | GET | (none) | ✅ |

### Search API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| searchAPI.search | /search | GET | ?q | ✅ |

### Signalements API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| signalementsAPI.create | /signalements | POST | data object | ✅ |
| signalementsAPI.getAll | /signalements | GET | (none) | ✅ |

### Notifications API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| notificationsAPI.getAll | /notifications | GET | (none) | ✅ |
| notificationsAPI.markAsRead | /notifications/{id}/read | PUT | id | ✅ |
| notificationsAPI.markAllAsRead | /notifications/read-all | PUT | (none) | ✅ |

### Admin API
| Function | Endpoint | Method | Parameters | Status |
|----------|----------|--------|------------|--------|
| adminAPI.getStats | /admin/stats | GET | (none) | ✅ |
| adminAPI.getUsers | /admin/users | GET | ?page, ?limit, ?search, ?role, ?status | ✅ |
| adminAPI.getUser | /admin/users/{id} | GET | id | ✅ |
| adminAPI.updateUserRole | /admin/users/{id}/role | PATCH | id, role | ✅ |
| adminAPI.banUser | /admin/users/{id}/ban | PATCH | id, reason | ✅ |
| adminAPI.unbanUser | /admin/users/{id}/unban | PATCH | id | ✅ |
| adminAPI.deleteUser | /admin/users/{id} | DELETE | id | ✅ |
| adminAPI.getArticles | /admin/articles | GET | ?page, ?limit, ?zone, ?status | ✅ |
| adminAPI.updateArticleStatus | /admin/articles/{id}/status | PATCH | id, status | ✅ |
| adminAPI.deleteArticle | /admin/articles/{id} | DELETE | id | ✅ |
| adminAPI.getAnnonces | /admin/annonces | GET | ?page, ?limit, ?status | ✅ |
| adminAPI.updateAnnonceStatus | /admin/annonces/{id}/status | PATCH | id, status | ✅ |
| adminAPI.deleteAnnonce | /admin/annonces/{id} | DELETE | id | ✅ |
| adminAPI.getDebates | /admin/debates | GET | ?page, ?limit | ✅ |
| adminAPI.deleteDebate | /admin/debates/{id} | DELETE | id | ✅ |
| adminAPI.getSignalements | /admin/signalements | GET | ?page, ?limit, ?status, ?type | ✅ |
| adminAPI.resolveSignalement | /admin/signalements/{id}/resolve | PATCH | id, action | ✅ |
| adminAPI.getAdmins | /admin/admins | GET | (none) | ✅ |
| adminAPI.promoteUser | /admin/admins | POST | userId, role | ✅ |
| adminAPI.demoteAdmin | /admin/admins/{id} | DELETE | id | ✅ |
| adminAPI.getLogs | /admin/logs | GET | ?page, ?limit, ?adminId, ?action | ✅ |

---

## 2. PAGE-BY-PAGE API CALLS

| Page File | API Call | Method | Parameters | Endpoint | Status |
|-----------|----------|--------|------------|----------|--------|
| app/page.tsx | (home - uses components) | - | - | - | - |
| app/pulse/page.tsx | articlesAPI.getAll() | GET | zone: 'pulse' | /articles?zone=pulse | ✅ |
| app/pulse/[slug]/page.tsx | articlesAPI.getOne() | GET | slug param | /articles/slug/{slug} | ✅ |
| app/savoir/page.tsx | articlesAPI.getAll() | GET | zone: 'savoir' | /articles?zone=savoir | ✅ |
| app/savoir/[slug]/page.tsx | articlesAPI.getOne() | GET | slug param | /articles/slug/{slug} | ✅ |
| app/avis/page.tsx | articlesAPI.getAll() | GET | zone: 'avis' | /articles?zone=avis | ✅ |
| app/avis/[slug]/page.tsx | articlesAPI.getOne() | GET | slug param | /articles/slug/{slug} | ✅ |
| app/place/page.tsx | annoncesAPI.getAll() | GET | (none) | /annonces | ✅ |
| app/place/[id]/page.tsx | annoncesAPI.getOne() | GET | id param | /annonces/{id} | ✅ |
| app/forum/page.tsx | forumAPI.getDebates() | GET | (none) | /forum/debates | ✅ |
| app/forum/[id]/page.tsx | forumAPI.getOne() | GET | id param | /forum/debates/{id} | ✅ |
| app/profil/[username]/page.tsx | usersAPI.getAll() | GET | (none) | /users | ✅ |
| app/hall-of-fame/page.tsx | forumAPI.getDebates() | GET | (none) | /forum/debates | ✅ |
| app/dossiers/[slug]/page.tsx | articlesAPI.getAll() | GET | zone: slug param | /articles?zone={slug} | ✅ |

---

## 3. COMPONENT API CALLS

### CommentSection.tsx
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| commentsAPI.getAll() | /comments | GET | targetId, targetType, page, limit | ✅ |

### CommentForm.tsx
| Endpoint (Direct Fetch) | Method | Parameters | Status |
|---|---|---|---|
| /comments | POST | content, targetId, targetType, parentId | ✅ |

### CommentItem.tsx
| Endpoint (Direct Fetch) | Method | Parameters | Status |
|---|---|---|---|
| /comments/{id}/like | POST | (none) | ✅ |
| /comments/{id}/like | DELETE | (none) | ✅ |
| /comments/{id}/replies | GET | (none) | ✅ |

---

## 4. HOOKS API CALLS

### useArticles.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| articlesAPI.getAll() | /articles | GET | (none) | ✅ |

### useComments.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| (No API calls - mock data) | - | - | - | ❌ |

### useVote.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| (No API calls - local state) | - | - | - | ❌ |

### useReactions.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| (No API calls - local state) | - | - | - | ❌ |

### useTrending.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| trendingAPI.getArticles() | /trending/articles | GET | (none) | ✅ |

### useLiveFeed.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| (Uses Socket.io - not REST) | - | WebSocket | - | 🔌 |

### useAutoRefresh.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| (Generic fetchFn - varies) | - | - | - | ⚙️ |

### useContentSocket.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| (Uses Socket.io - not REST) | - | WebSocket | - | 🔌 |

### useSocket.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| (Socket.io initialization) | - | WebSocket | - | 🔌 |

### useAuth.ts
| Function Called | Endpoint | Method | Parameters | Status |
|---|---|---|---|---|
| (Re-export of context) | - | - | - | 📋 |

---

## 5. DIRECT FETCH CALLS (Not Using API Objects)

### CommentForm.tsx
```javascript
fetch(process.env.NEXT_PUBLIC_API_URL + '/comments', {
  method: 'POST',
  headers: {...},
  body: JSON.stringify({content, targetId, targetType, parentId})
})
```
**Status:** ⚠️ Duplicates commentsAPI.create()

### CommentItem.tsx
```javascript
fetch(process.env.NEXT_PUBLIC_API_URL + `/comments/${comment.id}/like`, {
  method: 'DELETE'  OR  'POST'
})

fetch(process.env.NEXT_PUBLIC_API_URL + `/comments/${comment.id}/replies`)
```
**Status:** ⚠️ Could use commentsAPI.like/unlike/getReplies()

---

## 6. SUMMARY: API ENDPOINTS CALLED FROM FRONTEND

### All Unique Endpoints Being Called:

**Authentication:**
- POST /auth/register
- POST /auth/login

**Users:**
- GET /users (with ?page, ?limit, ?search, ?role, ?status)
- GET /users/{id}

**Articles:**
- GET /articles (with ?zone, ?page)
- GET /articles/slug/{slug}
- POST /articles

**Comments:**
- GET /comments (with ?targetId, ?targetType, ?page, ?limit)
- GET /comments/{id}/replies
- POST /comments
- PATCH /comments/{id}
- DELETE /comments/{id}
- POST /comments/{id}/like
- DELETE /comments/{id}/like

**Avis:**
- GET /avis/{id}/choices
- POST /avis/{id}/choices
- POST /avis/{id}/vote
- GET /avis/{id}/results

**Annonces:**
- GET /annonces
- GET /annonces/{id}
- POST /annonces

**Forum:**
- GET /forum/debates (with ?page)
- GET /forum/debates/{id}
- GET /forum/debates/{id}/arguments
- POST /forum/debates
- POST /forum/arguments

**Trending:**
- GET /trending/articles

**Search:**
- GET /search (with ?q)

**Notifications:**
- GET /notifications
- PUT /notifications/{id}/read
- PUT /notifications/read-all

**Socket.IO Events (Real-time):**
- new_article
- new_comment_*
- comment_liked
- avis_vote_*
- joinContent
- leaveContent

---

## 7. POTENTIALLY MISSING ENDPOINTS

Based on frontend calls that may not have backend implementations:

| Endpoint | Method | Called From | Risk Level |
|----------|--------|------------|-----------|
| /articles/slug/{slug} | GET | Multiple detail pages | ✅ Should exist |
| /avis/{id}/choices | GET | avis/[slug]/page.tsx | ⚠️ Check if implemented |
| /avis/{id}/vote | POST | avis component | ⚠️ Check if implemented |
| /avis/{id}/results | GET | avis component | ⚠️ Check if implemented |
| /forum/debates/{id}/arguments | GET | forum detail | ⚠️ Check if implemented |
| /trending/articles | GET | useTrending hook | ⚠️ Check if implemented |
| /trending/debates | GET | api.ts (defined but not called) | ⚠️ May not be used |
| /trending/featured | GET | api.ts (defined but not called) | ⚠️ May not be used |

---

## 8. QUALITY ISSUES IDENTIFIED

### ⚠️ Inconsistency: Direct Fetch vs API Objects
- **CommentForm.tsx** uses direct `fetch()` instead of `commentsAPI.create()`
- **CommentItem.tsx** uses direct `fetch()` instead of `commentsAPI.like/unlike/getReplies()`

**Recommendation:** Refactor to use centralized API objects for consistency.

### ⚠️ Socket.IO Event Naming
- Comment events: `new_comment_{targetId}`
- Avis events: `avis_vote_{articleId}`

**Recommendation:** Standardize naming convention (e.g., `{contentType}:{contentId}:event`)

### ⚠️ Mock Data in Hooks
- `useComments.ts` has hardcoded mock data
- `useVote.ts` and `useReactions.ts` are client-side only

**Recommendation:** Remove or flag as development-only.

---

## 9. ENDPOINT USAGE FREQUENCY

| Endpoint | Calls in Frontend | Priority |
|----------|---|---|
| /articles | 4+ | 🔴 High |
| /articles/slug/{slug} | 5+ | 🔴 High |
| /comments | 2+ | 🔴 High |
| /comments/{id}/replies | 1 | 🟡 Medium |
| /comments/{id}/like | 1 | 🟡 Medium |
| /forum/debates | 2 | 🟡 Medium |
| /forum/debates/{id} | 1 | 🟡 Medium |
| /annonces | 2 | 🟡 Medium |
| /annonces/{id} | 1 | 🟡 Medium |
| /users | 1 | 🟡 Medium |
| /trending/articles | 1 | 🟡 Medium |
| Other endpoints | 0 | 🟢 Low |

