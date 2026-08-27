import express from "express";
const router = express.Router();
import memberController from "./controllers/member.controller";
import productController from "./controllers/product.controller";
import orderController from "./controllers/order.controller";
import makeUploader from "./libs/utils/uploader";

/** MEMBER (SPA) */
router.post("/member/signup", memberController.signup);
router.post("/member/login", memberController.login);
router.post("/member/logout", memberController.logout);
router.post(
  "/member/update",
  memberController.verifyAuth,
  makeUploader("members").single("memberImage") as unknown as express.RequestHandler,
  memberController.updateMember
);
router.get("/member/top-users", memberController.getTopUsers);
router.get("/member/restaurant", memberController.getRestaurant);

/** PRODUCT (SPA) */
router.get("/product/all", productController.getProducts);
router.get("/product/:id", productController.getProduct);

/** ORDER (SPA) */
router.post("/order/create", memberController.verifyAuth, orderController.createOrder);
router.get("/order/all", memberController.verifyAuth, orderController.getMyOrders);
router.post("/order/update", memberController.verifyAuth, orderController.updateOrder);

export default router;
