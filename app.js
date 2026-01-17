const express = require('express');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const app = express();

// Configuration de base
app.use(express.json());

// Swagger
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'TimeTravel Museum API',
    version: '1.0.0',
    description: 'API pour gérer les voyages temporels'
  },
  servers: [{ url: 'http://localhost:3000/api/v1' }],
  paths: {
    // Ajouter les chemins Swagger ici si nécessaire
  }
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/timetravel')
.then(() => {
  console.log('✅ Connecté à MongoDB');
})
.catch((err) => {
  console.error('❌ Erreur de connexion à MongoDB:', err);
  process.exit(1); // On quitte le processus si la connexion échoue
});
   
// Événements de connexion
mongoose.connection.on('error', (err) => {
  console.error('❌ Erreur MongoDB:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB déconnecté');
});

// Routes
const timelines = require('./routes/timelines');
const characters = require('./routes/characters');
const artefacts = require('./routes/artefacts');
const voyages = require('./routes/voyages');
const stats = require('./routes/stats');

app.use('/api/v1/timelines', timelines);
app.use('/api/v1/characters', characters);
app.use('/api/v1/artefacts', artefacts);
app.use('/api/v1/voyages', voyages);
app.use('/api/v1/stats', stats);

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Une erreur est survenue' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Documentation API: http://localhost:${PORT}/api-docs`);
});

module.exports = app;
