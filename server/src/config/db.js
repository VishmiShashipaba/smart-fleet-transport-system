import mongoose from 'mongoose';

const connectDB = async () => {
  // Support both MONGO_URI (team standard) and MONGODB_URI
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  try {
    const targetUri = uri || 'mongodb://localhost:27017/smart_fleet';
    
    const conn = await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`\n⚠️  [Database Notice] Could not connect to MongoDB: ${error.message}`);
    console.warn('👉 The server is running in in-memory fallback mode.');
    console.warn('👉 Check network connection or ensure 0.0.0.0/0 is whitelisted in MongoDB Atlas.\n');
  }
};

export default connectDB;
