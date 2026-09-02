import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import conectarDB from "./src/config/database.js";
import usuarioRoutes from "./src/routes/usuario.routes.js";

dotenv.config();
console.log("MAILTRAP_HOST:", process.env.MAILTRAP_HOST);
console.log("MAILTRAP_PORT:", process.env.MAILTRAP_PORT);
console.log("MAILTRAP_USER:", process.env.MAILTRAP_USER);
const app = express();

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

app.use("/api/usuarios", usuarioRoutes);

app.get("/", (req, res) => {
  res.json({
    mensaje: "API Alquiler de Canchas funcionando correctamente",
  });
});

const PORT = process.env.PORT || 3000;
conectarDB();
app.listen(PORT, () => {
  console.log(`Servidor funcionando en http://localhost:${PORT}`);
});