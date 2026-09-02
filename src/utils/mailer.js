import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

console.log("SMTP HOST:", process.env.MAILTRAP_HOST);
console.log("SMTP PORT:", process.env.MAILTRAP_PORT);
console.log("SMTP USER:", process.env.MAILTRAP_USER);

export const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT),
  secure: false,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

transporter.verify((error) => {
  if (error) {
    console.error("Error de conexión con Mailtrap:", error);
  } else {
    console.log("Mailtrap conectado correctamente");
  }
});