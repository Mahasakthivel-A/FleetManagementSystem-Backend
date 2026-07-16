const express = require('express');
const mongoose = require('mongoose');
const app = express();
const commonRoutes = require('./Routes/commonRoutes');
const cors = require('cors');
const { getServerConfig } = require('./config');

const { PORT, MONGO_URI, shouldConnectToMongo } = getServerConfig();

app.use(express.json());
app.use(cors());
app.use('/api', commonRoutes);

if (shouldConnectToMongo) {
    mongoose.connect(MONGO_URI)
        .then(() => console.log('MongoDB connected'))
        .catch((err) => console.error('MongoDB connection error:', err));
} else {
    console.warn('MONGO_URI not set. Starting without MongoDB connection. Set MONGO_URI in .env to enable database operations.');
}

app.listen(PORT, () => console.log(`Server running on port http://localhost:${PORT}`));
