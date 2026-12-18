import mongoose from 'mongoose';

const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/lab06_ex1';

export async function connectDatabase(uri: string = process.env.MONGODB_URI ?? DEFAULT_MONGODB_URI): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  await mongoose.connect(uri);
}
