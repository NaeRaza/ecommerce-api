# Ecommerce API

API REST ecommerce construite avec NestJS, Prisma 7 et PostgreSQL.

---

## Technologies

- **NestJS** — framework Node.js
- **Prisma 7** — ORM PostgreSQL
- **JWT** — authentification
- **Swagger** — documentation interactive
- **Mailtrap** — emails en développement
- **class-validator** — validation des DTOs
- **Jest** — tests unitaires

---

## Installation

```bash
git clone https://github.com/NaeRaza/ecommerce-api.git
cd ecommerce-api
npm install
```

## Quick Start

**Avec Docker (recommandé):**
```bash
npm run db:build    # Première fois (build les images)
npm run db:start    # Lance l'app en arrière-plan
npm run db:logs     # Voir les logs en temps réel
```

**Sans Docker:**
```bash
npm run start:dev   # Lance en mode développement
```

---

## Scripts npm

### 🐳 Docker & Base de données
| Script | Description |
|---|---|
| `npm run db:build` | Build Docker initial (première fois) |
| `npm run db:start` | Lancer l'app en arrière-plan |
| `npm run db:stop` | Arrêter les conteneurs |
| `npm run db:restart` | Redémarrer |
| `npm run db:logs` | Voir les logs de l'app |
| `npm run db:logs:db` | Voir les logs de PostgreSQL |
| `npm run db:migrate` | Appliquer les migrations Prisma |
| `npm run db:reset` | Réinitialiser la BD complètement |

### 🚀 Développement
| Script | Description |
|---|---|
| `npm run start` | Lancer l'app (mode normal) |
| `npm run start:dev` | Lancer en watch mode (développement) |
| `npm run start:prod` | Lancer la version compilée (production) |

### ✅ Tests & Qualité
| Script | Description |
|---|---|
| `npm run test` | Lancer tous les tests |
| `npm run test:watch` | Tests en watch mode |
| `npm run test:cov` | Voir la couverture de code |
| `npm run lint` | Vérifier/corriger le linting |
| `npm run format` | Formater le code Prettier |

---

## Docker (Recommandé)

Lancez l'application avec Docker Compose (inclut PostgreSQL):

```bash
docker-compose up --build
```

La première exécution téléchargera les images et créera les conteneurs. Les migrations Prisma se feront automatiquement.

**Arrêter les conteneurs:**
```bash
docker-compose down
```

**Vérifier les conteneurs en cours:**
```bash
docker-compose ps
```

**Accès:**
- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api`
- PostgreSQL: `localhost:5433` (externe)

---

## Configuration

Crée un fichier `.env` à la racine du projet :

```bash
DATABASE_URL=postgresql://postgres:admin1234@localhost:5433/ecommerce_nest
JWT_SECRET=ton_secret_jwt
MAIL_HOST=sandbox.smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USER=ton_username
MAIL_PASS=ton_password
MAIL_FROM=noreply@ecommerce.com
```

**Avec Docker:** Les variables d'environnement sont automatiquement configurées dans `docker-compose.yml`.

## Base de données

**Avec Docker (recommandé):** Les migrations se font automatiquement au démarrage.

**Développement local (sans Docker):**

```bash
# Créer les tables
npx prisma migrate dev

# Générer le client TypeScript
npx prisma generate
```

## Lancer le projet

```bash
# Développement (watch mode)
npm run start:dev

# Production
npm run start:prod
```

## Documentation Swagger

Disponible sur `http://localhost:3000/api` après avoir lancé le projet.

---

## Tests

```bash
# Lancer les tests
npm run test

# Lancer en watch mode
npm run test:watch

# Voir la couverture de code
npm run test:cov
```

### Couverture des tests

| Service | Tests |
|---|---|
| AuthService | 18 tests |
| CategoryService | 6 tests |
| ProductsService | 8 tests |
| OrdersService | 7 tests |
| **Total** | **39 tests** |

---

## Fonctionnalités

### Authentification
- `POST /auth/register` — créer un compte
- `POST /auth/login` — connexion, retourne un token JWT
- `GET /auth/me` — profil de l'utilisateur connecté
- `POST /auth/forgot-password` — demande de réinitialisation du mot de passe
- `POST /auth/reset-password` — réinitialiser le mot de passe
- `POST /auth/refresh` — renouveler l'access token
- `POST /auth/logout` — se déconnecter

### Produits
- `GET /products` — liste avec pagination et filtres
- `GET /products/:id` — détail d'un produit
- `POST /products` — créer un produit (ADMIN)
- `PATCH /products/:id` — modifier un produit (ADMIN)
- `DELETE /products/:id` — supprimer un produit (ADMIN)
- `POST /products/:id/image` — uploader une image (ADMIN)

### Catégories
- `GET /category` — liste des catégories
- `GET /category/:id` — détail d'une catégorie
- `POST /category` — créer une catégorie (ADMIN)
- `DELETE /category/:id` — supprimer une catégorie (ADMIN)

### Commandes
- `POST /orders` — passer une commande (CLIENT)
- `GET /orders` — mes commandes
- `GET /orders/history` — historique avec totaux
- `GET /orders/:id` — détail d'une commande avec total calculé
- `PATCH /orders/:id` — modifier le statut (ADMIN)

---

## Pagination et filtres

```
GET /products?page=1&limit=10
GET /products?search=iphone
GET /products?minPrice=100&maxPrice=500
GET /products?categoryId=1
```

---

## Rôles

| Rôle | Accès |
|---|---|
| `VISITOR` | Lecture seule |
| `CLIENT` | Passer des commandes |
| `ADMIN` | Tout gérer |

---

## Emails automatiques

- **Inscription** → mail de bienvenue
- **Commande confirmée** → mail de confirmation
- **Mot de passe oublié** → mail avec token de réinitialisation

---

## Structure du projet

```
src/
├── auth/         → authentification JWT + rôles
├── products/     → CRUD produits + pagination + upload
├── category/     → CRUD catégories
├── orders/       → gestion des commandes
├── mail/         → système d'emails
├── prisma/       → connexion base de données
└── common/       → filtres globaux
```
