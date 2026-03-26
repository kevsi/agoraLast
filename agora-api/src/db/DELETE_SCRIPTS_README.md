# Scripts de Suppression d'Articles

## ⚠️ ATTENTION - Scripts Destructifs

Ces scripts suppriment **définitivement** des articles de la base de données. Cette opération est **irréversible**.

## 🗑️ Scripts Disponibles

### 1. Supprimer TOUS les articles

```bash
# Vérifier avant suppression (sans danger)
npm run delete-all-articles

# Confirmer et exécuter la suppression
npm run delete-all-articles:confirm
```

**Ce que fait le script :**
- Compte tous les articles (7876 actuellement)
- Affiche la distribution par zone
- Demande une confirmation explicite
- Timeout de 10 secondes pour annulation automatique
- Supprime tous les articles si confirmé

### 2. Supprimer par zone

```bash
# Zone PULSE (4854 articles)
npm run delete-zone:pulse
npm run delete-zone:pulse:confirm

# Zone SAVOIR (2358 articles)
npm run delete-zone:savoir
npm run delete-zone:savoir:confirm

# Zone AVIS (664 articles)
npm run delete-zone:avis
npm run delete-zone:avis:confirm

# Zone FORUM (0 articles)
npm run delete-zone:forum
npm run delete-zone:forum:confirm

# Zone PLACE (0 articles)
npm run delete-zone:place
npm run delete-zone:place:confirm
```

**Ce que fait le script :**
- Vérifie que la zone existe
- Compte les articles dans cette zone
- Affiche 3 exemples d'articles à supprimer
- Demande une confirmation explicite
- Timeout de 10 secondes pour annulation automatique
- Supprime uniquement les articles de cette zone si confirmé

## 🔒 Sécurités Intégrées

1. **Double confirmation** : Vérification puis confirmation
2. **Timeout automatique** : 10 secondes pour annuler
3. **Affichage des données** : Montre exactement ce qui sera supprimé
4. **Vérification post-suppression** : Confirme que tout a été supprimé
5. **Messages clairs** : Avertissements et informations détaillées

## 📊 État Actuel (25/03/2026)

- **Total articles** : 7876
- **PULSE** : 4854 articles (61.6%)
- **SAVOIR** : 2358 articles (29.9%)
- **AVIS** : 664 articles (8.5%)
- **FORUM** : 0 articles (0%)
- **PLACE** : 0 articles (0%)

## 🚀 Utilisation Recommandée

### Pour tout nettoyer :
```bash
npm run delete-all-articles
# Attendre 10s puis :
npm run delete-all-articles:confirm
```

### Pour nettoyer une zone spécifique :
```bash
npm run delete-zone:avis
# Attendre 10s puis :
npm run delete-zone:avis:confirm
```

### Pour tester sans danger :
```bash
npm run delete-zone:forum  # Zone vide - juste pour tester
```

## 🔄 Après Suppression

Après avoir supprimé des articles :
1. **Redémarrer l'API** : `npm run start:dev`
2. **Vider le cache Redis** si nécessaire
3. **Vérifier le frontend** pour s'assurer que tout fonctionne
4. **Utiliser le script seed** si vous voulez rajouter des données de test

## ⚡ Pro Tips

- **Tester avec une zone vide** d'abord (`forum` ou `place`)
- **Sauvegarder la base** avant toute suppression massive
- **Utiliser Ctrl+C** pour annuler rapidement pendant le timeout
- **Vérifier les logs** pour confirmer la suppression

## 📝 Notes

- Les scripts utilisent Drizzle ORM pour des suppressions sûres
- Les contraintes foreign key sont gérées automatiquement
- Le cache Redis expire naturellement (5 minutes TTL)
- Les compteurs sur le frontend se mettront à jour automatiquement
