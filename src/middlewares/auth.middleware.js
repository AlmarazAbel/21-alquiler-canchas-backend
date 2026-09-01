import jwt from "jsonwebtoken";

export const verificarToken = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        mensaje: "No estás autenticado",
      });
    }

    const usuario = jwt.verify(token, process.env.JWT_SECRET);

    req.usuario = usuario;

    next();
  } catch (error) {
    console.error("Error al verificar token:", error);

    return res.status(401).json({
      mensaje: "Token inválido o expirado",
    });
  }
};