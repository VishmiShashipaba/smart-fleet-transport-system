import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  try {
    // If no URI provided, attempt local MongoDB with a short 3-second timeout
    const targetUri = uri || 'mongodb://localhost:27017/smart-fleet-transport';
    
    const conn = await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 3000 // Fast timeout so server doesn't freeze
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`\n⚠️  [Database Notice] Could not connect to MongoDB: ${error.message}`);
    console.warn('👉 The server is still RUNNING in in-memory mode!');
    console.warn('👉 When your friend provides the shared database URI, add MONGODB_URI to your .env file.\n');
  }
};

export default connectDB;

