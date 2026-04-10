import { Router, type IRouter } from "express";
import healthRouter from "./health";
import threadsRouter from "./threads";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(threadsRouter);
router.use(adminRouter);

export default router;
