# TESTING CHECKLIST - Système Commentaires + Avis

## Instructions
- Vous pouvez créer/modifier des articles, annonces, débats
- UNE instance d'article avis doit exister pour tester AvisChoices
- Testez chaque point dans l'ordre

---

## 1. COMMENTAIRES - Création & Affichage

- [ ] **Créer un commentaire**
  - Navigate to article/avis/annonce/débat detail page
  - Click CommentForm textarea
  - Add comment (2-1000 chars)
  - Submit & verify appears immediately at top

- [ ] **Voir le compteur de commentaires**
  - Verify title shows correct count: "X commentaire(s)"
  
- [ ] **Commentaire apparaît avec bon format**
  - Avatar affichée (28px for root)
  - Username visible
  - Date relative ("Il y a 2h", "Il y a 1j", etc)
  - Content visible
  - Like button (🤍 heart empty)
  - Reply button (only on root comments)

---

## 2. COMMENTAIRES - Like & Unlike

- [ ] **Liker un commentaire (authentifié)**
  - Click like button (❤️ becomes red)
  - Counter increments +1
  - Button text changes to "Contrairement"
  - Animation smooth (small scale pulse)

- [ ] **Unlike un commentaire**
  - Click liked button again
  - Heart reverts to 🤍 (white)
  - Counter decrements -1
  - State persists on refresh

- [ ] **Non-authentifié see message**
  - Logout
  - Try like a comment
  - "Connecte-toi pour interagir" message appears

---

## 3. COMMENTAIRES - Réponses (Depth=1)

- [ ] **Répondre à un commentaire**
  - Click Reply button on root comment
  - Form appears inline with "Réponds à @username"
  - Type reply & submit
  - Reply appears nested under parent (ml-12 margin)
  - Avatar smaller (28px)
  - Background darker (#0a0a0a)

- [ ] **Voir compteur de réponses**
  - Root comment shows "Voir X réponse(s) ↓" button
  - Click button fetches replies
  - Replies load smoothly

- [ ] **Max depth enforcement**
  - Try replying to a reply → should NOT allow (no Reply button)

- [ ] **Réponse affiche auteur**
  - "@username" mentioned in context if applicable
  - Reply linked to parent (visually nested)

---

## 4. COMMENTAIRES - Édition & Suppression

- [ ] **Modifier un commentaire (auteur uniquement)**
  - Create comment as User A
  - Click edit button (only visible to author)
  - Change text
  - Submit → "modifié" badge appears
  - editedAt timestamp shown

- [ ] **Supprimer un commentaire**
  - Click delete button (owner only)
  - Comment replaced with "[Commentaire supprimé]"
  - repliesCount decremented on parent (if reply)
  - Data persists (deletedAt set, content hidden)

- [ ] **Edit/Delete unavailable for non-author**
  - Login as different user
  - No edit/delete buttons visible

---

## 5. COMMENTAIRES - Tri & Pagination

- [ ] **Tri par "Plus récents"**
  - Comments sorted DESC by createdAt
  - Newest first

- [ ] **Tri par "Plus likés"** (if implemented)
  - Comments sorted DESC by likesCount
  - Most liked first

- [ ] **Pagination "Voir plus commentaires"**
  - Page 1 shows ~10 comments
  - Click "Voir plus" → appends next page
  - Button disabled on last page

---

## 6. AVIS CHOICES - Affichage & Countdown

- [ ] **Navigation vers page avis**
  - Go to /avis/[slug]
  - AvisChoices component visible before CommentSection

- [ ] **Choices affichées**
  - Title: "Donne ton avis" (or custom question)
  - X votes count
  - Countdown "[Xj Xh XminXs]" OR "[Xh Xmin Xs]"
  - 3-4 choice buttons with emoji + label

- [ ] **Countdown updates live**
  - Countdown decrements every 1 second
  - Format changes (days→hours→minutes)
  - Timer accurate

- [ ] **Vote count per choice**
  - Each button shows count & percentage
  - Progress bar fills from 0 to 100%
  - Percentages sum to ~100%

---

## 7. AVIS CHOICES - Voting

- [ ] **Voter sur un choix (authentifié)**
  - Click choice button
  - Button pulses (scale animation)
  - Choices locked (can't vote again)
  - Round badge "✓ Ton choix" appears on voted choice
  - Counter increments
  - Percentage updated

- [ ] **Non-authentifié cannot vote**
  - "Connecte-toi pour voter" message visible
  - Click attempts → redirect or modal login

- [ ] **Vote persists on refresh**
  - Vote badge "✓ Ton choix" still visible
  - Can't change vote
  - "Tu as voté" green message appears

- [ ] **Voter can see results**
  - Results always visible (even after voting)
  - Live updates if others vote (socket.io)

---

## 8. AVIS CHOICES - Deadline Handling

- [ ] **Deadline passed → Vote Closed**
  - Create avis with 1-minute deadline
  - Wait for deadline to expire
  - "Vote fermé" red badge appears
  - Choice buttons disabled
  - "Tu peux consulter les résultats" OR similar message

- [ ] **Results shown after deadline**
  - Winner choice highlighted (if applicable)
  - Frozen state (no more voting)

---

## 9. AVIS CHOICES - Default Choices

- [ ] **Créer article avis → auto-receive opinion template**
  - Create new article with zone='avis'
  - Navigate to article detail
  - AvisChoices visible with "D'accord/Pas d'accord/Nuancé/Sans opinion"
  - 72h countdown started
  - 0 votes initially

---

## 10. AVIS CHOICES - Template Selection (Optional - if config UI exists)

- [ ] **Config panel visible to author**
  - Author sees AvisChoicesConfig section
  - Can choose template: Film/Produit/Opinion
  - Can set custom question
  - Can select duration: 24h/48h/72h/7j

- [ ] **Custom template application**
  - Film template shows: "À voir", "Moyen", "À éviter"
  - Produit template shows: "Excellent", "Convenable", "Décevant"
  - Opinion template shows: "D'accord", "Pas d'accord", "Nuancé", "Sans opinion"

---

## 11. SOCKET.IO - REAL-TIME UPDATES

- [ ] **Open avis page in 2 browsers**
  - Browser A: Vote on choice 1
  - Browser B: IMMEDIATELY see vote count update
  - No page refresh needed
  - Others' votes reflected real-time

- [ ] **Comment socket.io**
  - Browser A: Post comment on article
  - Browser B: See comment appear immediately
  - Optimistic updates prevent duplicates

- [ ] **Like socket.io**
  - Browser A: Like comment
  - Browser B: Like count increments instantly
  - Real-time without refresh

---

## 12. GENERIC CONTENT TARGETING (targetType)

- [ ] **Comments on Article** (targetType='article')
  - /pulse/[slug] → commentaires visibles
  - /savoir/[slug] → commentaires visibles

- [ ] **Comments on Annonce** (targetType='annonce')
  - /place/[id] → commentaires visibles

- [ ] **Comments on Débat** (targetType='debat')
  - /forum/[id] → commentaires visibles

- [ ] **Comments on Avis** (targetType='avis')
  - /avis/[slug] → commentaires + choices visibles

---

## 13. ERROR HANDLING

- [ ] **Non-auth redirects **
  - Try submit comment without login → login redirect
  - Try vote without login → login redirect

- [ ] **Validation messages**
  - Comment empty → submit disabled
  - Comment > 1000 chars → red counter warning
  - Character counter shows real-time

- [ ] **Network errors fade gracefully**
  - Bad request → error toast/message
  - Failed delete → rollback UI

---

## 14. UI/UX DETAILS

- [ ] **Smooth animations**
  - Like heart scales smoothly
  - Like button scales on hover
  - Reply form slides in smoothly
  - Choice buttons scale on click (pulse)

- [ ] **Loading states**
  - Skeleton loaders for comments on initial load
  - "Chargement..." button state during submission

- [ ] **Empty states**
  - "Aucun commentaire pour le moment" with emoji
  - "Sois le premier à commenter!"

- [ ] **Responsive design**
  - Comments readable on mobile
  - Buttons tappable (> 44px height)
  - Text wraps correctly

---

## 15. BUILD & DEPLOYMENT

- [ ] **Frontend builds without errors**
  ```bash
  cd agora && npx tsc --noEmit && npm run build
  ```

- [ ] **Backend builds without errors**
  ```bash
  cd agora-api && npx tsc --noEmit && npm run build
  ```

- [ ] **No console errors in browser**
  - Open DevTools console
  - No red errors on any page
  - Socket.io connections established

- [ ] **No database errors**
  - Check backend logs
  - No SQL migration issues
  - Tables created successfully

---

## PASS CRITERIA

✅ All 15 categories PASS
✅ Frontend: 0 TypeScript errors
✅ Backend: 0 TypeScript errors  
✅ Socket.io: Real-time events working
✅ No console errors
✅ Responsive design works

---

## KNOWN LIMITATIONS

- [ ] Edit timestamp not fully implemented in backend (can add)
- [ ] Sort by "Most liked" requires backend aggregation (can add)
- [ ] Particle effects on choice submit (CSS only, not implemented)
- [ ] Autorefresh socket rooms on disconnect/reconnect edge case

---

## NEXT PHASE: PRODUCTION

Once all tests pass:
1. Deploy to staging environment
2. Load testing (multiple concurrent users)
3. Database backup strategy
4. Monitoring & logging setup
5. Error tracking (Sentry, etc)
