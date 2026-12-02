# Livr'Saclay - Partie d'Oliver (front livreur, admin, temps réel, mise en production)

## Lancer le projet

```bash
cp .env.example .env
docker compose up --build        # tout le projet : http://localhost:8080
```

Développement du front seul (le back tourne sur le port 4000) :

```bash
cd front && npm install && npm run dev   # http://localhost:5173
npm run lint && npm test                 # types + tests Vitest
npm run e2e                              # tests Playwright (le projet doit tourner)
```

Après le premier `npm install`, **commiter `front/package-lock.json`** (la CI utilise `npm ci`).

## Où est quoi

| Dossier / fichier | Rôle |
|---|---|
| `docker-compose.yml`, `.env.example` | Lance db + back + front en une commande |
| `docs/back.Dockerfile.template` | Modèle à donner à Serge et Franck pour `back/Dockerfile` |
| `.github/workflows/ci.yml` | CI : lint, tests, build, puis e2e sur Docker |
| `front/src/types.ts` | **Seul endroit à adapter** si le back change des noms de champs |
| `front/src/lib/api.ts` | Appels HTTP (préfixe `/api`, jeton JWT, erreurs) |
| `front/src/lib/socket.ts` + `context/SocketContext.tsx` | Une connexion Socket.io par session |
| `front/src/lib/useSocketEvent.ts` | Écouter un évènement dans un composant |
| `front/src/components/CampusMap.tsx` | Carte Leaflet (points, retrait, livraison, trajet) |
| `front/src/pages/livreur/*` | Disponibles, En cours, Gains |
| `front/src/pages/admin/*` | Statistiques, Utilisateurs, Produits, Litiges |
| `front/e2e/*` | Parcours « commander » et « livrer » |

## À valider avec les autres (hypothèses faites)

Tout ce qui suit est une **supposition** à confirmer pendant la réunion de fin de S1 (contrat d'API).

**Routes utilisées**

- `POST /auth/login` -> `{ token, user }` ; `GET /users/me` -> `user` (`roles` = tableau)
- `GET /deliveries?statut=DISPONIBLE` ; `GET /deliveries/mine` ; `POST /deliveries/:id/accept` (réponse 409 si déjà prise) ; `PATCH /deliveries/:id/status` `{ statut }`
- `GET /campus-points`
- `GET /notifications` ; `PATCH /notifications/:id/read`
- `GET /admin/users` ; `PATCH /admin/users/:id` `{ statut }`
- `GET /admin/products` ; `PATCH /admin/products/:id` `{ visible }`
- `GET /admin/disputes` ; `PATCH /admin/disputes/:id` `{ decision }` (`REMBOURSER_CLIENT` ou `REJETER`)
- `GET /admin/stats` -> `{ totaux, commandesParJour, repartitionStatuts }`
- Les listes sont des tableaux simples (pas d'enveloppe `{ items }`).
- Le back est joignable sans préfixe : `/api/orders` côté front devient `/orders` (nginx et Vite retirent `/api`).

**Évènements Socket.io** (connexion avec `auth: { token }`)

| Évènement | Contenu | Utilisé par |
|---|---|---|
| `delivery:available` | `{ delivery }` | liste « Disponibles » |
| `delivery:taken` | `{ deliveryId }` | liste « Disponibles » |
| `order:status` | `{ orderId, statut }` | « En cours », suivi client |
| `notification:new` | `{ notification }` | cloche de notifications |

**Statuts** : écrits sans accent dans le code (`ACCEPTEE`, `PRETE`, `LIVREE`, `ANNULEE`) car les accents posent problème dans les énumérations Prisma. Livraison : `DISPONIBLE`, `ACCEPTEE`, `RECUPEREE`, `EN_ROUTE`, `LIVREE`.

**Pour les tests e2e**

- Seed (Franck) : un compte client, un compte livreur (`client@…` / `livreur@…`, mot de passe `Password123!`, modifiable par variables `E2E_*`), au moins un produit et une livraison `DISPONIBLE`.
- `data-testid` à partager avec Jean Philippe : `login-email`, `login-password`, `login-submit`, `product-card`, `add-to-cart`, `cart-link`, `checkout`, `pay-wallet`, `order-status`.

## Checklist par semaine

**S1 - Fondations** (livrable critique : Docker pour tout le monde)
- [ ] Dépôt GitHub, branche `main` protégée, tableau GitHub Projects
- [ ] Ce squelette poussé, `npm install` fait, `package-lock.json` commité
- [ ] `docker compose up` fonctionne (donner `docs/back.Dockerfile.template` à Serge et Franck)
- [ ] CI verte sur une première pull request
- [ ] Récupérer la charte de Jean Philippe, remplacer la couleur `brand` dans `tailwind.config.js`
- [ ] Valider le contrat d'API et les évènements Socket.io ci-dessus

**S2 - Espace livreur**
- [ ] « Disponibles » branché sur la vraie API
- [ ] « En cours » : les 3 étapes de statut
- [ ] Premier déploiement en ligne (ne pas attendre la S4)

**S3 - Carte, direct, début admin**
- [ ] Carte alimentée par `/campus-points`
- [ ] Évènements Socket.io branchés (liste en direct, notifications) une fois documentés par Serge
- [ ] Pages Utilisateurs, Produits, Litiges ; Statistiques dès que Franck livre `/admin/stats`
- [ ] Écrire le parcours « livrer » Playwright

**S4 - Finition**
- [ ] Parcours « commander » Playwright
- [ ] Tests e2e verts dans la CI
- [ ] Déploiement final et lien de démo
- [ ] Gel des fonctionnalités 3 jours avant le rendu

## Une tâche est terminée quand

Elle est testée, relue par un autre membre, fusionnée sur `main` et fonctionne dans Docker.

## Limites connues de ce squelette

- Écrit sans accès réseau : `npm install`, `npm run lint` et `docker compose up` n'ont pas pu être exécutés ici. Premier réflexe : les lancer et corriger les éventuelles erreurs de types.
- Le trajet sur la carte est une ligne droite entre retrait et livraison (suffisant pour la version minimale).
- Pas de position GPS en direct du livreur (idée bonus).
- La page de connexion est minimale : celle de Jean Philippe la remplace.
