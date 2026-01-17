const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Timeline = require('../models/Timeline');
const Character = require('../models/Character');
const Voyage = require('../models/Voyage');
const User = require('../models/User');

describe('TimeTravel Museum API', () => {
  let adminToken;

  beforeAll(async () => {
    // Attendre que la connexion MongoDB soit établie
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  afterAll(async () => {
    // Fermer la connexion
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Nettoyer les collections
    await Timeline.deleteMany({});
    await Character.deleteMany({});
    await Voyage.deleteMany({});
    await User.deleteMany({});

    // Créer un utilisateur admin pour les tests
    const adminId = '507f1f77bcf86cd799439011'; // ObjectId valide
    const admin = await User.create({
      _id: adminId,
      username: 'admin',
      email: 'admin@test.com',
      password: 'password',
      role: 'admin'
    });
    adminToken = jwt.sign({ id: adminId }, process.env.JWT_SECRET || 'secret');
  });

  describe('Validations temporelles', () => {
    test('Devrait empêcher la création d\'un personnage avec naissance après décès', async () => {
      const timeline = await Timeline.create({
        name: 'Test Timeline',
        startYear: 1000,
        endYear: 2000,
        era: 'Moderne'
      });

      const response = await request(app)
        .post('/api/v1/characters')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Character',
          birthYear: 1820,
          deathYear: 1800, // Paradoxe
          timeline: timeline._id,
          role: 'scientifique',
          importanceScore: 50
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Paradoxe temporel');
    });

    test('Devrait empêcher l\'association d\'un artefact à un personnage né après sa découverte', async () => {
      const timeline = await Timeline.create({
        name: 'Test Timeline',
        startYear: 1000,
        endYear: 2000,
        era: 'Moderne'
      });

      const character = await Character.create({
        name: 'Test Character',
        birthYear: 1900,
        timeline: timeline._id,
        role: 'scientifique',
        importanceScore: 50
      });

      const response = await request(app)
        .post('/api/v1/artefacts')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Test Artefact',
          discoveryYear: 1850, // Avant naissance
          material: 'métal',
          character: character._id,
          timeline: timeline._id,
          value: 100
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Paradoxe temporel');
    });
  });

  describe('Limites de réservation', () => {
    test('Devrait limiter à 3 voyages futurs par utilisateur', async () => {
      // Utiliser l'admin créé dans beforeEach
      const user = await User.findById('507f1f77bcf86cd799439011'); // L'admin créé

      const timeline = await Timeline.create({
        name: 'Test Timeline',
        startYear: 1000,
        endYear: 2000,
        era: 'Moderne'
      });

      const character = await Character.create({
        name: 'Test Character',
        birthYear: 1500,
        timeline: timeline._id,
        role: 'scientifique',
        importanceScore: 50
      });

      // Créer 3 voyages
      for (let i = 0; i < 3; i++) {
        await Voyage.create({
          user: user._id,
          timeline: timeline._id,
          character: character._id,
          dateVoyage: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000) // Futur
        });
      }

      // Tenter un 4ème
      const response = await request(app)
        .post('/api/v1/voyages/reserver')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          timelineId: timeline._id,
          characterId: character._id,
          dateVoyage: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          userId: user._id
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Limite de 3 voyages futurs');
    });
  });

  describe('Statistiques', () => {
    test('Devrait retourner les statistiques de densité temporelle', async () => {
      const timeline = await Timeline.create({
        name: 'Test Timeline',
        startYear: 1400,
        endYear: 1600,
        era: 'Renaissance'
      });

      await Character.create({
        name: 'Test Character',
        birthYear: 1450,
        timeline: timeline._id,
        role: 'artiste',
        importanceScore: 80
      });

      const response = await request(app)
        .get('/api/v1/stats/densite-temporelle');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('charactersByCentury');
      expect(response.body).toHaveProperty('importanceByTimeline');
    });
  });
});