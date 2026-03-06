export function setupSocket(io) {
  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Join a room for specific email account updates
    socket.on('join-account', (accountId) => {
      socket.join(`account_${accountId}`);
      console.log(`Socket ${socket.id} joined account_${accountId}`);
    });

    // Leave account room
    socket.on('leave-account', (accountId) => {
      socket.leave(`account_${accountId}`);
    });

    // Join dashboard room for global updates
    socket.on('join-dashboard', () => {
      socket.join('dashboard');
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });
}

export function emitNewEmail(io, accountId, emailData) {
  io.to(`account_${accountId}`).emit('new-email', emailData);
  io.to('dashboard').emit('sync-update', { accountId, email: emailData });
}

export function emitSyncStatus(io, accountId, status) {
  io.to(`account_${accountId}`).emit('sync-status', status);
  io.to('dashboard').emit('sync-status', { accountId, ...status });
}
