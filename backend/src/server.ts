import app from './app';
import { connectDB } from './config/database';
import { config } from './config/env';

const startServer = async () => {
  await connectDB();

  app.listen(config.port, () => {
    console.log(`CareerPilot API running on port ${config.port}`);
  });
};

startServer();
