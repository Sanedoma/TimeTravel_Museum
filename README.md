# TimeTravel Museum API

API pour gérer les voyages temporels du musée TimeTravel Museum. Permet de gérer des timelines, personnages historiques, artefacts et réservations de voyages VR.

## Installation

1. Cloner le repository
2. Installer les dépendances :
   ```bash
   npm install
   ```
3. Configurer les variables d'environnement dans un fichier `.env` :
   ```
   MONGODB_URI=mongodb://localhost:27017/timetravel
   JWT_SECRET=votre_secret_jwt
   PORT=3000
   ```
4. Lancer avec Docker :
   ```bash
   docker-compose up --build
   ```
   Ou lancer manuellement :
   ```bash
   npm start
   ```

## Utilisation

### Endpoints principaux

#### Timelines
- `GET /api/v1/timelines` - Lister les timelines actives
- `POST /api/v1/timelines` - Créer une timeline (admin)
- `GET /api/v1/timelines/:id` - Détails d'une timeline
- `DELETE /api/v1/timelines/:id` - Supprimer une timeline (soft delete)

#### Characters
- `GET /api/v1/characters` - Lister les personnages
- `POST /api/v1/characters` - Créer un personnage (admin)
- `GET /api/v1/characters/:id` - Détails d'un personnage

#### Artefacts
- `GET /api/v1/artefacts` - Lister les artefacts
- `POST /api/v1/artefacts` - Créer un artefact (admin)

#### Voyages
- `POST /api/v1/voyages/reserver` - Réserver un voyage
- `GET /api/v1/voyages/historique/:userId` - Historique des voyages
- `POST /api/v1/voyages/:id/annuler` - Annuler un voyage

#### Statistiques
- `GET /api/v1/stats/densite-temporelle` - Densité temporelle
- `GET /api/v1/stats/top-personnages` - Top personnages
- `GET /api/v1/stats/voyages-populaires` - Voyages populaires

### Authentification
Utiliser JWT dans le header `Authorization: Bearer <token>`

### Exemple de réservation
```json
POST /api/v1/voyages/reserver
{
  "timelineId": "60d5ecb74bbb4c001f8b4567",
  "characterId": "60d5ecb74bbb4c001f8b4568",
  "dateVoyage": "2026-06-15T10:00:00Z",
  "userId": "60d5ecb74bbb4c001f8b4569"
}
```

## Tests
```bash
npm test
```

## Documentation API
Accessible via `/api-docs` avec Swagger UI.

## Architecture

### Modèles de données
```
Timeline
├── name, startYear, endYear, era, isActive, virtualLock

Character
├── name, birthYear, deathYear, timeline, role, importanceScore, virtualLock

Artefact
├── title, discoveryYear, century, material, character, timeline, value, virtualLock

Voyage
├── user, timeline, character, dateVoyage, status, rating

User
├── username, email, password, role
```

### Relations temporelles
- Character appartient à une Timeline
- Artefact appartient à un Character et une Timeline
- Voyage référence User, Timeline, Character

### Validations
- Pas de paradoxes temporels (naissance > décès, artefact avant naissance)
- Limite de 3 voyages futurs par utilisateur
- Soft delete avec virtualLock

## Développement
- `npm run dev` pour le développement avec nodemon
- Tests avec Jest et Supertest
- Docker pour l'environnement de production

[Exemples à compléter]