const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');

const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const notFoundHandler = require('./middleware/notFoundHandler');
const redirectRoutes = require('./routes/redirectRoutes');
const urlRoutes = require('./routes/urlRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();

app.set('trust proxy', 1);

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));
app.use(mongoSanitize());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/favicon.ico', (_req, res) => {
  res.status(204).end();
});

app.use('/api', apiLimiter);
app.use('/api', urlRoutes);
app.use('/api', statsRoutes);
app.use('/', redirectRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
