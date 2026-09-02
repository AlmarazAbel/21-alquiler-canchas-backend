import Usuario from "../models/Usuario.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { transporter } from "../utils/mailer.js";

export const registrarUsuario = async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body;

    // Verificar que lleguen todos los campos
    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({
        mensaje: "Todos los campos son obligatorios",
      });
    }

    // Normalizar email
    const emailNormalizado = email.toLowerCase().trim();

    // Verificar si el email ya está registrado
    const usuarioExistente = await Usuario.findOne({
      email: emailNormalizado,
    });

    if (usuarioExistente) {
      return res.status(400).json({
        mensaje: "El email ya está registrado",
      });
    }

    // Encriptar contraseña
    const passwordEncriptada = await bcrypt.hash(password, 10);

    // Generar código de verificación de 6 dígitos
    const codigoVerificacion = Math.floor(
      100000 + Math.random() * 900000,
    ).toString();

    // El código vence en 10 minutos
    const codigoVerificacionExpira = new Date(Date.now() + 10 * 60 * 1000);
    const ultimoCodigoEnviado = new Date();
    
    const nuevoUsuario = new Usuario({
      nombre,
      apellido,
      email: emailNormalizado,
      password: passwordEncriptada,
      emailVerificado: false,
      codigoVerificacion,
      codigoVerificacionExpira,
      ultimoCodigoEnviado,
    });

    await nuevoUsuario.save();

    // Enviar email
    await transporter.sendMail({
      from: `"Alquiler de Canchas" <no-reply@alquilerdecanchas.com>`,
      to: nuevoUsuario.email,
      subject: "Verificación de email",
      html: `
        <h2>¡Bienvenido a Alquiler de Canchas!</h2>

        <p>Hola ${nuevoUsuario.nombre},</p>

        <p>
          Gracias por registrarte. Para verificar tu dirección de email,
          utilizá el siguiente código:
        </p>

        <h1>${codigoVerificacion}</h1>

        <p>
          Este código tiene una validez de 10 minutos.
        </p>

        <p>
          Si no realizaste este registro, podés ignorar este mensaje.
        </p>
      `,
    });

    res.status(201).json({
      mensaje:
        "Usuario registrado correctamente. Revisá tu email para verificar tu cuenta.",
      usuario: {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        apellido: nuevoUsuario.apellido,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol,
        emailVerificado: nuevoUsuario.emailVerificado,
      },
    });
  } catch (error) {
    console.error("Error al registrar usuario:", error);

    res.status(500).json({
      mensaje: "Error al registrar el usuario",
    });
  }
};
export const obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.find().select("-password");

    res.status(200).json(usuarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al obtener los usuarios",
    });
  }
};
export const obtenerUsuarioPorId = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        mensaje: "El ID del usuario no es válido",
      });
    }

    const usuario = await Usuario.findById(req.params.id).select("-password");

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    res.status(200).json(usuario);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al obtener el usuario",
    });
  }
};
export const actualizarUsuario = async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        mensaje: "El ID del usuario no es válido",
      });
    }

    if (req.usuario.rol !== "admin" && req.usuario.id !== req.params.id) {
      return res.status(403).json({
        mensaje: "No tenés permisos para modificar este usuario",
      });
    }

    const datosActualizar = {};

    if (nombre !== undefined) datosActualizar.nombre = nombre;
    if (apellido !== undefined) datosActualizar.apellido = apellido;
    if (email !== undefined) datosActualizar.email = email;

    if (password !== undefined) {
      datosActualizar.password = await bcrypt.hash(password, 10);
    }

    // Solo un administrador puede cambiar el rol
    if (req.usuario.rol === "admin" && req.body.rol !== undefined) {
      datosActualizar.rol = req.body.rol;
    }

    // Solo un administrador puede activar/desactivar usuarios
    if (req.usuario.rol === "admin" && req.body.activo !== undefined) {
      datosActualizar.activo = req.body.activo;
    }

    if (Object.keys(datosActualizar).length === 0) {
      return res.status(400).json({
        mensaje: "No hay datos válidos para actualizar",
      });
    }

    const usuarioActualizado = await Usuario.findByIdAndUpdate(
      req.params.id,
      datosActualizar,
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!usuarioActualizado) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    res.status(200).json({
      mensaje: "Usuario actualizado correctamente",
      usuario: usuarioActualizado,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Error al actualizar el usuario",
    });
  }
};
export const eliminarUsuario = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        mensaje: "El ID del usuario no es válido",
      });
    }

    const usuarioEliminado = await Usuario.findByIdAndDelete(req.params.id);

    if (!usuarioEliminado) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    res.status(200).json({
      mensaje: "Usuario eliminado correctamente",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al eliminar el usuario",
    });
  }
};

export const iniciarSesion = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        mensaje: "El email y la contraseña son obligatorios",
      });
    }

    const usuario = await Usuario.findOne({ email });

    if (!usuario) {
      return res.status(401).json({
        mensaje: "Email o contraseña incorrectos",
      });
    }

    if (!usuario.activo) {
      return res.status(403).json({
        mensaje: "El usuario está desactivado",
      });
    }

    const passwordCorrecta = await bcrypt.compare(password, usuario.password);

    if (!passwordCorrecta) {
      return res.status(401).json({
        mensaje: "Email o contraseña incorrectos",
      });
    }
    if (!usuario.emailVerificado) {
      return res.status(403).json({
        mensaje: "Debés verificar tu email antes de iniciar sesión",
      });
    }
    const token = jwt.sign(
      {
        id: usuario._id,
        rol: usuario.rol,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    res.status(200).json({
      mensaje: "Inicio de sesión correcto",
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);

    res.status(500).json({
      mensaje: "Error al iniciar sesión",
    });
  }
};
export const verificarEmail = async (req, res) => {
  try {
    const { email, codigo } = req.body;

    // Verificar que lleguen los datos
    if (!email || !codigo) {
      return res.status(400).json({
        mensaje: "El email y el código son obligatorios",
      });
    }

    // Normalizar email
    const emailNormalizado = email.toLowerCase().trim();

    // Buscar usuario
    const usuario = await Usuario.findOne({
      email: emailNormalizado,
    });

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    // Verificar si ya está verificado
    if (usuario.emailVerificado) {
      return res.status(400).json({
        mensaje: "El email ya está verificado",
      });
    }

    // Verificar que el código coincida
    if (usuario.codigoVerificacion !== codigo) {
      return res.status(400).json({
        mensaje: "El código de verificación es incorrecto",
      });
    }

    // Verificar que el código no haya expirado
    if (
      !usuario.codigoVerificacionExpira ||
      Date.now() > usuario.codigoVerificacionExpira.getTime()
    ) {
      return res.status(400).json({
        mensaje: "El código de verificación ha expirado",
      });
    }

    // Verificar email
    usuario.emailVerificado = true;

    // Eliminar el código utilizado
    usuario.codigoVerificacion = null;
    usuario.codigoVerificacionExpira = null;

    await usuario.save();

    return res.status(200).json({
      mensaje: "Email verificado correctamente",
    });
  } catch (error) {
    console.error("Error al verificar email:", error);

    return res.status(500).json({
      mensaje: "Error al verificar el email",
    });
  }
};
export const reenviarCodigo = async (req, res) => {
  try {
    const { email } = req.body;

    // Verificar que llegue el email
    if (!email) {
      return res.status(400).json({
        mensaje: "El email es obligatorio",
      });
    }

    // Normalizar email
    const emailNormalizado = email.toLowerCase().trim();

    // Buscar usuario
    const usuario = await Usuario.findOne({
      email: emailNormalizado,
    });

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    // Verificar si ya está verificado
    if (usuario.emailVerificado) {
      return res.status(400).json({
        mensaje: "El email ya está verificado",
      });
    }
// Verificar que hayan pasado 60 segundos desde el último envío
if (usuario.ultimoCodigoEnviado) {
  const segundosTranscurridos =
    (Date.now() - usuario.ultimoCodigoEnviado.getTime()) / 1000;

  if (segundosTranscurridos < 60) {
    const segundosRestantes = Math.ceil(
      60 - segundosTranscurridos,
    );

    return res.status(429).json({
      mensaje: `Debés esperar ${segundosRestantes} segundos antes de solicitar otro código`,
    });
  }
}
    // Generar nuevo código de 6 dígitos
    const nuevoCodigo = Math.floor(100000 + Math.random() * 900000).toString();

    // El nuevo código vence en 10 minutos
    const nuevaExpiracion = new Date(Date.now() + 10 * 60 * 1000);

    // Guardar nuevo código
    usuario.codigoVerificacion = nuevoCodigo;
    usuario.codigoVerificacionExpira = nuevaExpiracion;
    usuario.ultimoCodigoEnviado = new Date();

    await usuario.save();

    // Enviar nuevo código
    await transporter.sendMail({
      from: `"Alquiler de Canchas" <no-reply@alquilerdecanchas.com>`,
      to: usuario.email,
      subject: "Nuevo código de verificación",
      html: `
        <h2>Nuevo código de verificación</h2>

        <p>Hola ${usuario.nombre},</p>

        <p>
          Solicitaste un nuevo código para verificar tu dirección de email.
        </p>

        <h1>${nuevoCodigo}</h1>

        <p>
          Este código tiene una validez de 10 minutos.
        </p>
      `,
    });

    return res.status(200).json({
      mensaje: "Se envió un nuevo código de verificación a tu email",
    });
  } catch (error) {
    console.error("Error al reenviar código:", error);

    return res.status(500).json({
      mensaje: "Error al reenviar el código de verificación",
    });
  }
};
