const express = require('express');
const mongoose = require('mongoose')
const app = express();
const dotenv = require('dotenv');
const path = require('path');
const commonRoutes = require("./Routes/commonRoutes")
const cors = require('cors');

dotenv.config();
app.use(express.json());
app.use(cors());
// app.use(cors({
//     origin: 'https://fleet-management-system-2aecswbba-mahasakthivel-as-projects.vercel.app/',
//     methods: ['GET', 'POST', 'PUT', 'DELETE'],
//     credentials: true,
//   }));
app.use("/api",commonRoutes)

mongoose.connect(process.env.MONGO_URI).then(()=>console.log("MongoDB connected")).catch((err) => console.error("MongoDB connection error:", err))
const PORT = process.env.PORT ;
app.listen(PORT, () => console.log(`Server running on port http://localhost:${PORT}`));
