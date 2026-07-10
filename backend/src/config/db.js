const mongoose = require('mongoose');

/**
 * Establishes a connection to the MongoDB database with optimized settings.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5s before erroring
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Exit process with failure in production, but let it throw in development for debugging
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      throw error;
    }
  }
};

// Monitor connection events
mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB connection disconnected. Retrying...');
});

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB internal connection error: ${err.message}`);
});

module.exports = connectDB;
