import mongoose from 'mongoose';
import { logger } from '../utils/logger';

export async function connectDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI
    || 'mongodb://localhost:27017/meta-dev-dashboard';

  mongoose.connection
    .on('connected',    () => logger.info('MongoDB connected'))
    .on('error',        (e) => logger.error('MongoDB error', e))
    .on('disconnected', () => logger.warn('MongoDB disconnected'));

  await mongoose.connect(uri, { maxPoolSize: 10 });
}
