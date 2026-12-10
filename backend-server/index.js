require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./src/config/db');
const logger = require('./src/utils/logger');
const errorHandler = require('./src/middleware/errorHandler');

// Route Imports
const scanRoutes = require('./src/routes/scanRoutes');
const reportRoutes = require('./src/routes/reportRoutes');

const app = express();

// 1. Connect to MongoDB
connectDB();

// 2. Middleware
app.use(cors()); // Allows React Native to talk to this API
app.use(express.json()); // Parses incoming JSON payloads
app.use(morgan('dev')); // Logs HTTP requests to the console

// 3. API Routes
app.use('/api/v1/scan', scanRoutes);
app.use('/api/v1/report', reportRoutes);

// Health Check Endpoint
app.get('/', (req, res) => {
  res.status(200).json({ status: 'success', message: 'UPI Fraud Shield API Gateway is online.' });
});

// 4. Global Error Handling
app.use(errorHandler);

// 5. Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  logger.info(`🚀 Backend Server running on http://localhost:${PORT}`);
});