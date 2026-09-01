import { Router } from "express";
import { registrarUsuario ,obtenerUsuarios,obtenerUsuarioPorId} from "../controllers/usuario.controller.js";

const router = Router();

router.post("/registro", registrarUsuario);
router.get("/", obtenerUsuarios);
router.get("/:id", obtenerUsuarioPorId);

export default router;
