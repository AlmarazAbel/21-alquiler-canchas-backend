import { Router } from "express";
import {
  registrarUsuario,
  obtenerUsuarios,
  obtenerUsuarioPorId,
  actualizarUsuario,
  eliminarUsuario,
  iniciarSesion,
} from "../controllers/usuario.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = Router();

router.post("/registro", registrarUsuario);
router.post("/login", iniciarSesion);

router.get("/", verificarToken, verificarRol("admin"), obtenerUsuarios);
router.get("/:id", verificarToken, obtenerUsuarioPorId);

router.put("/:id", verificarToken, actualizarUsuario);
router.delete("/:id", verificarToken, verificarRol("admin"), eliminarUsuario);

export default router;
