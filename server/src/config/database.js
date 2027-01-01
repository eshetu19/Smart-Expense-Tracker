
import mongoose from 'mongoose';
import config from './index.js';

mongoose.set('strictQuery', true);

let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose.connect(config.db.uri, config.db.options)
    .then((conn) => {
      console.log(`Database connected: ${conn.connection.host}`);
      console.log(`Database: ${conn.connection.name}`);
      return conn.connection;
    })
    .catch((error) => {
      connectionPromise = null;
      console.error('Database connection failed:', error.message);
      throw error;
    });

  return connectionPromise;
};

mongoose.connection.on('connected', () => {
  console.log('Mongoose: connected');
});

mongoose.connection.on('error', (err) => {
  console.error(`Mongoose error: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  connectionPromise = null;
  console.warn('Mongoose: disconnected');
});

const disconnectDB = async () => {
  if (mongoose.connection.readyState === 0) return;

  await mongoose.connection.close();
  connectionPromise = null;
  console.log('Database connection closed');
};

export { connectDB, disconnectDB };
export default connectDB;
