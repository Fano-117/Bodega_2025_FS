import express from "express";
import CasillaController from "../controllers/CasillaController";
import CasillaInteractor from "../interactors/CasillaInteractor";
import verifyAuthentication from "../middlewares/auth/verifyAuthentication";
import CasillaRepository from "../repository/CasillaRepository";
import DatabaseService from "../services/DatabaseService";

const router = express.Router();

const databaseService = new DatabaseService(); // Assuming you have a DatabaseService class to handle DB connections
const casillaRepository = new CasillaRepository(databaseService);
const casillaInteractor = new CasillaInteractor(casillaRepository);
const casillaController = new CasillaController(casillaInteractor);

router.get(
  "/",
  verifyAuthentication,
  casillaController.getCasillas.bind(casillaController)
);
router.get(
  "/origen/:origen",
  verifyAuthentication,
  casillaController.getCasillasByOrigen.bind(casillaController)
);
router.get(
  "/id/:id",
  verifyAuthentication,
  casillaController.getCasillaById.bind(casillaController)
);

router.post(
  "/timeline",
  verifyAuthentication,
  casillaController.addTimeline.bind(casillaController)
);

router.get(
  "/timeline/:id",
  verifyAuthentication,
  casillaController.getTimelineById.bind(casillaController)
);

export default router;
