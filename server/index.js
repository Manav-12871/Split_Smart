console.log("INDEX FILE LOADED");
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const createSchema = require('./db/schema');
const authRoutes = require('./routes/auth');
const groupsRouter = require('./routes/groups');
const expensesRouter = require('./routes/expenses');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS enabled for development
app.use(cors());

// Log incoming registration attempts
app.use('/api/auth/register', (req, res, next) => {
    console.log(`[AUTH] Registration attempt: ${req.body?.email}`);
    next();
});

// JSON body parser
app.use(express.json());

// Initialize Database Schema on startup
createSchema();

// Mount auth routes
app.use('/api/auth', authRoutes);

// Mount groups routes
app.use('/api/groups', groupsRouter);

const paymentsRouter = require('./routes/payments');

// Mount expenses routes (handles /api/groups/:id/expenses and /api/expenses/:id)
app.use('/api', expensesRouter);

// Mount payments routes
app.use('/api/payments', paymentsRouter);

app.listen(PORT, () => {
    console.log(`SplitSmart server running on port ${PORT}`);
});
