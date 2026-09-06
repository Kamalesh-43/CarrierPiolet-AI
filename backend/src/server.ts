import app from './app';
import { connectDB } from './config/database';
import { config } from './config/env';

const startServer = async () => {
  await connectDB();

  const PORT = config.port;
  const HOST = '0.0.0.0';

  const server = app.listen(PORT, HOST, () => {
    console.log(`[Production Ready] CareerPilot API listening on http://${HOST}:${PORT} (${config.env})`);
  });

  // Graceful Shutdown
  const shutdown = () => {
    console.log('Shutting down HTTP server gracefully...');
    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

startServer();
