import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      minlength: [2, "El nombre debe tener al menos 2 caracteres"],
      maxlength: [30, "El nombre no puede superar los 30 caracteres"],
      trim: true,
    },

    apellido: {
      type: String,
      required: [true, "El apellido es obligatorio"],
      minlength: [2, "El apellido debe tener al menos 2 caracteres"],
      maxlength: [30, "El apellido no puede superar los 30 caracteres"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [100, "El email no puede superar los 100 caracteres"],
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "El email no tiene un formato válido",
      ],
    },

    password: {
      type: String,
      required: [true, "La contraseña es obligatoria"],
      minlength: [8, "La contraseña debe tener al menos 8 caracteres"],
      maxlength: [64, "La contraseña no puede superar los 64 caracteres"],
    },

    rol: {
      type: String,
      enum: {
        values: ["usuario", "admin"],
        message: "El rol debe ser usuario o admin",
      },
      default: "usuario",
    },

    activo: {
      type: Boolean,
      default: true,
    },
    emailVerificado: {
      type: Boolean,
      default: false,
    },

    codigoVerificacion: {
      type: String,
      default: null,
    },

    codigoVerificacionExpira: {
      type: Date,
      default: null,
    },
    ultimoCodigoEnviado: {
  type: Date,
  default: null,
},
  },
  {
    timestamps: true,
  },
);

const Usuario = mongoose.model("Usuario", usuarioSchema);

export default Usuario;
