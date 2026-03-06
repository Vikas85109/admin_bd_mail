import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { setupSocket } from './socket/socketHandler.js';
import authRoutes from './routes/auth.js';
import serverRoutes from './routes/servers.js';
import domainRoutes from './routes/domains.js';
import emailAccountRoutes from './routes/emailAccounts.js';
import emailRoutes from './routes/emails.js';
import syncLogRoutes from './routes/syncLogs.js';
import { startSyncCron } from './services/imapSync.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many login attempts, try again later' }
});

// Make io accessible in routes
app.set('io', io);

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/servers', serverRoutes);
app.use('/api/domains', domainRoutes);
app.use('/api/email-accounts', emailAccountRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/sync-logs', syncLogRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.io setup
setupSocket(io);

// Start IMAP sync cron
startSyncCron(io);

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
