import mongoose from 'mongoose';

// Single place that knows how to connect to MongoDB (SRP).
// Reuses an existing connection so serverless calls don't reconnect every time.
export default async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing in server/.env');
  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${conn.connection.host}`);
}
