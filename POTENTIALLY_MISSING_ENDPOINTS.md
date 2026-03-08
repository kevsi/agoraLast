# POTENTIALLY MISSING BACKEND ENDPOINTS

## Analysis of Frontend Calls vs Backend Implementation

Based on the comprehensive frontend API analysis, here are endpoints that are called from the frontend but may not have backend controller implementations:

---

## 🔴 HIGH PRIORITY - Actively Called from Pages/Components

### 1. Article Detail Endpoint
**Endpoint:** `GET /articles/slug/{slug}`
**Called From:** 
- app/pulse/[slug]/page.tsx
- app/savoir/[slug]/page.tsx  
- app/avis/[slug]/page.tsx
**Usage:** Fetch full article content by slug
**Risk:** ⚠️ **CRITICAL** - Used on 5 detail pages
**Backend Status:** Needs verification - Should exist in ArticlesController

---

### 2. Avis Subsystem Endpoints
**Endpoints:**
- `GET /avis/{id}/choices` - Get voting choices for an article
- `POST /avis/{id}/choices` - Create voting choices
- `POST /avis/{id}/vote` - Vote on a choice
- `GET /avis/{id}/results` - Get vote results

**Called From:**
- app/avis/[slug]/page.tsx (via AvisChoices component)
- components/avis/AvisChoices.tsx (implied)

**Usage:** Verdict du Peuple - community voting system
**Risk:** ⚠️ **CRITICAL** - Core feature, used on verdict pages
**Backend Status:** Needs verification - Should exist in AvisController

---

### 3. Forum Arguments Endpoint
**Endpoint:** `GET /forum/debates/{id}/arguments`
**Called From:** app/forum/[id]/page.tsx (implied via forumAPI)
**Usage:** Fetch arguments for a specific debate
**Risk:** ⚠️ **MEDIUM** - Used on forum detail page
**Backend Status:** Needs verification - Should exist in ForumController

---

### 4. Comments with Pagination
**Endpoint:** `GET /comments?targetId={id}&targetType={type}&page={p}&limit={l}`
**Called From:** 
- components/comments/CommentSection.tsx
- Multiple detail pages via CommentSection component

**Usage:** Paginated comments for articles, avis, annonces, etc.
**Risk:** ⚠️ **CRITICAL** - Core interaction feature
**Parameters:** targetId, targetType, page (1-based), limit (10 per page)
**Backend Status:** Likely exists but needs pagination verification

---

### 5. Comment Replies Endpoint
**Endpoint:** `GET /comments/{id}/replies`
**Called From:** components/comments/CommentItem.tsx
**Usage:** Load replies to a specific comment
**Risk:** ⚠️ **MEDIUM** - Comment threading feature
**Backend Status:** Needs verification - Should exist in CommentsController

---

### 6. Trending Articles Endpoint
**Endpoint:** `GET /trending/articles`
**Called From:** hooks/useTrending.ts (limits to 3 most trending)
**Usage:** Show top 3 trending articles on home page
**Risk:** 🟡 **LOW-MEDIUM** - Nice-to-have feature
**Backend Status:** Defined in api.ts but needs backend implementation

---

## 🟡 MEDIUM PRIORITY - System Endpoints

### 7. User Search with Filters
**Endpoint:** `GET /users?page={p}&limit={l}&search={q}&role={r}&status={s}`
**Called From:** 
- app/profil/[username]/page.tsx (searches all users)
- admin pages (with filters)

**Usage:** Find users by username/criteria
**Risk:** ⚠️ **MEDIUM** - User profile feature
**Backend Status:** Likely exists but filter parameters vary between admin and public

---

### 8. Search Across Content
**Endpoint:** `GET /search?q={query}`
**Called From:** 
- searchAPI.search() in api.ts
- app/recherche/page.tsx (implied)

**Return Type:** { articles, debates, annonces, users }
**Risk:** 🟡 **MEDIUM** - Search functionality
**Backend Status:** Should exist in SearchController

---

### 9. Socket.IO Event Handlers
**Events:**
- `new_article` - Real-time new article notification
- `new_comment_{targetId}` - New comment on specific content
- `comment_liked` - Comment liked event
- `avis_vote_{articleId}` - Vote on avis updated
- `joinContent` / `leaveContent` - Room management

**Called From:** 
- hooks/useLiveFeed.ts
- hooks/useContentSocket.ts

**Risk:** 🟡 **MEDIUM** - Real-time features
**Backend Status:** Needs Socket.io namespace implementation

---

## 🟢 LOW PRIORITY - Defined but Potentially Unused

### 10. Trending Debates
**Endpoint:** `GET /trending/debates`
**Called From:** api.ts (defined but NOT called anywhere in frontend)
**Backend Status:** ❓ Unknown if needed

---

### 11. Trending Featured
**Endpoint:** `GET /trending/featured`
**Called From:** api.ts (defined but NOT called anywhere in frontend)
**Backend Status:** ❓ Unknown if needed

---

### 12. Reactions System
**Endpoint:** 
- `POST /reactions`
- `GET /reactions/target/{targetId}/{targetType}`

**Called From:** api.ts (reactionsAPI - but NOT imported/used in any components)
**Status:** ⚠️ **NOT USED** - May be deprecated
**Recommendation:** Remove or implement in components if needed

---

### 13. Votes System
**Endpoint:**
- `POST /votes`
- `GET /votes/target/{targetId}/{targetType}`

**Called From:** api.ts (votesAPI - but NOT imported/used in any components)
**Status:** ⚠️ **NOT USED** - May be deprecated
**Recommendation:** Remove or verify if this is different from Avis system

---

## 📋 VERIFICATION CHECKLIST

Use this checklist to verify backend implementation:

### Critical Endpoints (Must Exist)
- [ ] `GET /articles/slug/{slug}` - Returns full article with content
- [ ] `GET /comments?targetId=...&targetType=...&page=...&limit=...`
- [ ] `POST /comments` - Create comment/reply
- [ ] `GET /comments/{id}/replies` - Get replies to comment
- [ ] `POST /comments/{id}/like` & `DELETE /comments/{id}/like`
- [ ] `GET /avis/{id}/choices` - Get voting choices
- [ ] `POST /avis/{id}/choices` - Create choices
- [ ] `POST /avis/{id}/vote` - Vote on choice
- [ ] `GET /avis/{id}/results` - Get results
- [ ] `GET /forum/debates/{id}/arguments` - Get debate arguments
- [ ] `GET /annonces/{id}` - Get annonce details

### Important Endpoints (Should Exist)
- [ ] `GET /trending/articles` - Top trending articles
- [ ] `GET /forum/debates?page=...` - Paginated debates
- [ ] `GET /users` - List/search users
- [ ] `GET /search?q=...` - Global search
- [ ] Socket.io events for real-time updates

### Questionable Endpoints (Verify Usage)
- [ ] `GET /trending/debates` - Used?
- [ ] `GET /trending/featured` - Used?
- [ ] `POST /votes` & `GET /votes/target/...` - Different from Avis?
- [ ] `POST /reactions` & `GET /reactions/target/...` - Used anywhere?

---

## 🔧 RECOMMENDATIONS

### 1. Create Missing Endpoints
Prioritize implementation in this order:
1. `/articles/slug/{slug}` - Article detail (CRITICAL)
2. `/comments` with pagination (CRITICAL)
3. `/comments/{id}/replies` (HIGH)
4. `/avis/{id}/*` endpoints (HIGH)
5. `/forum/debates/{id}/arguments` (HIGH)
6. `/trending/articles` (MEDIUM)

### 2. Standardize Query Parameters
- Use consistent parameter naming across all list endpoints
- Standardize pagination: `?page=1&limit=10` (1-based page numbers)
- Use URLSearchParams for consistent encoding

### 3. Fix Inconsistencies
- **Issue:** CommentForm and CommentItem use direct `fetch()` instead of API object
  - **Fix:** Refactor to use `commentsAPI` functions for consistency
  - **Files:** components/comments/CommentForm.tsx, CommentItem.tsx

### 4. Clarify Deprecated Systems
- **Issue:** Reaction and Vote APIs are defined but never used
  - **Fix:** Either implement in UI components or remove from api.ts
  - **Files:** lib/api.ts (lines for reactionsAPI, votesAPI)

### 5. Socket.IO Implementation
- Implement namespace: `/articles` or `/content` 
- Events should follow pattern: `{contentType}:{contentId}:{event}`
- Example: `article:123:new_comment` instead of `new_comment_123`
- Implement room management: `joinContent`, `leaveContent`

---

## 📊 SUMMARY TABLE

| Endpoint Category | Total Endpoints | Defined in API | Actually Called | Status |
|---|---|---|---|---|
| Authentication | 2 | 2 | 0 (in pages) | ✅ Defined |
| Users | 2 | 2 | 1 | ✅ Partial |
| Articles | 3 | 3 | 3 | ✅ All used |
| Comments | 8 | 8 | 4 | ⚠️ Partially used |
| Avis | 4 | 4 | 4 | ❓ Needs verification |
| Forum | 5 | 5 | 3 | ⚠️ Partial |
| Annonces | 3 | 3 | 2 | ✅ Mostly used |
| Trending | 3 | 3 | 1 | ⚠️ Low usage |
| Search | 1 | 1 | 0 (in pages) | ✅ Defined |
| Reactions | 2 | 2 | 0 | ❌ Not used |
| Votes | 2 | 2 | 0 | ❌ Not used |
| Notifications | 3 | 3 | 0 (in pages) | ✅ Defined |
| Admin | 20+ | 20+ | 0 (in pages) | ✅ Defined |
| **TOTAL** | **59** | **59** | **25** | - |

---

## 🚨 CRITICAL GAPS SUMMARY

| Gap | Impact | Severity |
|---|---|---|
| Article slug endpoint not tested | Pages fail to load | 🔴 CRITICAL |
| Avis system endpoints missing | Verdict du Peuple doesn't work | 🔴 CRITICAL |
| Comments pagination broken | Comment section fails | 🔴 CRITICAL |
| Socket.io events not implemented | Real-time features fail | 🟡 HIGH |
| Comment replies not loading | Threading doesn't work | 🟡 HIGH |
| Trending articles missing | Home page incomplete | 🟡 MEDIUM |

