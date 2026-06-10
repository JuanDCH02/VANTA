import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('MONGO_URI no está definida en las variables de entorno');
      process.exit(1);
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB Atlas conectado correctamente');
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Error al conectar con MongoDB:', message);
    process.exit(1);
  }
};

export default connectDB;
