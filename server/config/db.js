import mongoose from 'mongoose';

const connectDB = async () => {
  const uris = [
    process.env.MONGO_URI,
    'mongodb://127.0.0.1:27018/collabsphere',
    'mongodb://127.0.0.1:27017/collabsphere'
  ].filter(Boolean);

  let lastError;
  for (const uri of uris) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 2500
      });
      console.log(`[MongoDB] Connected successfully: ${conn.connection.host}:${conn.connection.port}/${conn.connection.name}`);
      return conn;
    } catch (error) {
      lastError = error;
      console.warn(`[MongoDB] Could not connect to ${uri.replace(/\/\/[^@]+@/, '//***@')}: ${error.message}`);
    }
  }

  console.error(`[MongoDB] Fatal connection error: ${lastError?.message}`);
  process.exit(1);
};

export default connectDB;
