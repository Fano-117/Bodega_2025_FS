import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "path";
import verifyAuthentication from "./middlewares/auth/verifyAuthentication";
import errorHandler from "./middlewares/errorHandler";
import casillaRoutes from "./routes/casillaRoutes";
import DatabaseService from "./services/DatabaseService";
import { useNavigate } from "react-router-dom"; 
const databaseService = new DatabaseService();

dotenv.config();

const app = express();
const port = 3033;
const basePath = process.env.BASE_PATH || "/";

app.use(cors({ origin: true, credentials: true }));

app.use(
  `${basePath}`,
  express.static(path.join(__dirname, "..", "client", "dist"))
);

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// app.use("/api/auth", authRoutes);

app.use(`${basePath}/api/casillas`, casillaRoutes);

app.get(`${basePath}/auth`, verifyAuthentication, (req, res) => {
  const user = req.user;
  console.log(user);
  res.json({ message: "Authenticated" });
  return;
});

app.get(`${basePath}`, (req, res) => {
  console.log("Redirecting to index.html");
  res.sendFile(path.join(__dirname, "client", "dist", "index.html"));
});


app.use(errorHandler);

if (require.main === module) {
  (async () => {
    try {
      await databaseService.connect();
      app.listen(port, () => {
        console.log(`Server started at http://localhost:${port}`);
      });
    } catch (error) {
      console.error("Failed to start the server:", error);
    }
  })();
}

export default app;
