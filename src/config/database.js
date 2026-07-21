import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoUrl = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce';

  try {
    await mongoose.connect(mongoUrl, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('Base de datos conectada correctamente');
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error.message);
    process.exit(1);
  }
};

export default connectDB;
