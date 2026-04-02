import mongoose from 'mongoose';

const connectDB = async (retries = 5) => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in .env');
    }
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 60000,
      connectTimeoutMS: 15000,
      retryWrites: true,
      maxPoolSize: 10,
      minPoolSize: 5,
      maxIdleTimeMS: 45000,
    });
    
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    
    // Handle connection events
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected, attempting to reconnect...');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });
    
  } catch (error) {
    console.error(`❌ MongoDB connection failed (attempt ${6 - retries}/5): ${error.message}`);
    if (retries > 0) {
      console.log(`Retrying in 3 seconds...`);
      await new Promise(resolve => setTimeout(resolve, 3000));
      return connectDB(retries - 1);
    }
    console.error('FATAL: Could not connect to MongoDB after 5 attempts.');
    process.exit(1);
  }
};

export default connectDB;
