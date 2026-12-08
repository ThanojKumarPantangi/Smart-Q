export const forceLogoutSession = (io, sessionId) => {
  if (!io || !sessionId) return;
  const room = `session:${sessionId}`;
  io.to(room).emit("SESSION_REVOKED");
  io.in(room).disconnectSockets(true);
};
