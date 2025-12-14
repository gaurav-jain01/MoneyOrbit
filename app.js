import express from 'express';
import authApiRoutes from './routes/authApiRoutes.js';
import ipoApiRoutes from './routes/ipoApiRoutes.js';
import { connectDB } from './config/db.js';
import dotenv from 'dotenv';
import { errorHandler } from './middlewares/errorHandler.js';
import cors from 'cors';
dotenv.config();
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use('/api/admin',authApiRoutes);
app.use('/api/ipo',ipoApiRoutes);

app.use(errorHandler);

app.listen(3000, async () => {
    await connectDB();
    console.log('Connected to MongoDB');
    console.log('Server is running on port 3000');
});