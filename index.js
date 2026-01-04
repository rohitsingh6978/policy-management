import express from "express";
import helmet from "helmet";
import dotenv from "dotenv";
import { connectDB } from "./src/config/db.js";
import policyRoutes from "./src/api/policy/routes.js";
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
connectDB();

app.use(express.json());
app.use(helmet());
app.use("/api/policy", policyRoutes);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const swaggerDocument = JSON.parse(fs.readFileSync(path.join(__dirname, './swagger.json'), 'utf8'));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.listen(PORT, () => console.log("Server running on port 3000"));