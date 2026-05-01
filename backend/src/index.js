const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middlewares/error');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const morgan = require('morgan');
const logger = require('./utils/logger');
const { connectRedis } = require('./config/redis');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Connect to Redis
connectRedis();

// Route files
const auth = require('./routes/authRoutes');
const tasks = require('./routes/taskRoutes');

const app = express();

// Use Morgan for HTTP request logging, streaming to Winston logger
app.use(morgan('combined', { stream: { write: message => logger.http(message.trim()) } }));

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Swagger Documentation
const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Mount routers
app.use('/api/v1/auth', auth);
app.use('/api/v1/tasks', tasks);

// Error handler middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
