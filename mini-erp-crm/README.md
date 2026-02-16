# Mini ERP CRM. Gestion simplifiée d’inventaire.

Application fullstack permettant la gestion d’un inventaire minimal (ajout + consultation de matériels), conçue dans une logique professionnelle : sécurité, accessibilité et structuration claire.

---

## Objectif du projet.

Ce projet montre :

- Mise en place d’une architecture frontend, backend séparée.
- Implémentation d’une authentification JWT simple.
- Intégration de mesures de sécurité minimales côté API.
- Respect des bases d’accessibilité (WCAG).
- Structuration claire et maintenable d’un projet fullstack.

---

## Architecture.

- Architecture en deux services :

- Frontend (React. Vite).  
 
- API REST (Node.js. Express).  
 
- Base de données SQLite.

- Communication via HTTP (JSON) avec authentification par token JWT.

---

## Sécurité implémentée.

Côté backend :

- Helmet (headers de sécurité HTTP).
- Rate limiting (protection brute force basique).
- Validation des entrées utilisateur.
- Authentification par JWT.
- Stockage sécurisé du mot de passe via variable d’environnement.
- CORS configuré.

Objectif : montrer une compréhension des bonnes pratiques minimales pour une API exposée.

---

## Accessibilité.

Interface pensée pour :

- Navigation complète au clavier.
- Gestion explicite du focus.
- Zones aria-live pour messages dynamiques.
- Skip link (accès direct au contenu principal).
- Non dépendance exclusive à la couleur pour les messages.

Conformité aux principes WCAG de base.

---

## Stack Technique.

### Frontend.
- React.
- Vite.
- Fetch API.
- Gestion d’état via hooks.

### Backend.
- Node.js.
- Express.
- SQLite.
- JWT.
- Helmet.
- express-rate-limit.

---

## Installation

Backend:
cd backend
npm install
npm run dev

Frontend:
cd frontend
npm install
npm run dev




