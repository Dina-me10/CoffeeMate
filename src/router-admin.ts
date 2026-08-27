import express from "express";
const routerAdmin = express.Router();
import cafeController from "./controllers/cafe.controller";
import productController from "./controllers/product.controller";
import makeUploader from "./libs/utils/uploader";

/** CAFE */
routerAdmin.get("/", cafeController.goHome);
routerAdmin
  .get("/login", cafeController.getLogin)
  .post("/login", cafeController.processLogin);

routerAdmin
  .get("/signup", cafeController.getSignup)
  .post(
    "/signup",
    makeUploader("members").single("memberImage") as unknown as express.RequestHandler,
    cafeController.processSignup
  );

routerAdmin.get("/logout", cafeController.logout);
routerAdmin.get("/check-me", cafeController.checkAuthSession);

/** Product */
routerAdmin.get(
  "/product/all",
  cafeController.verifyCafe,
  productController.getAllProducts
);
routerAdmin.post(
  "/product/create",
  cafeController.verifyCafe,
  makeUploader("products").array("productImages", 5) as unknown as express.RequestHandler,
  productController.createNewProduct
);
routerAdmin.post(
  "/product/:id",
  cafeController.verifyCafe,
  productController.updateChosenProduct
);

/** User */
routerAdmin.get(
  "/user/all",
  cafeController.verifyCafe,
  cafeController.getUsers
);
routerAdmin.post(
  "/user/edit",
  cafeController.verifyCafe,
  cafeController.updateChosenUser
);

export default routerAdmin;