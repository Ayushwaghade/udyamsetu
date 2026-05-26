import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import categoriesRouter from "./categories";
import shgRouter from "./shg";
import usersRouter from "./users";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import summaryRouter from "./summary";
import adminRouter from "./admin";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(categoriesRouter);
router.use(shgRouter);
router.use(usersRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(summaryRouter);
router.use(adminRouter);
router.use(uploadRouter);

export default router;
