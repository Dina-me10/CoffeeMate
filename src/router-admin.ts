import express from "express";
const routerAdmin = express.Router();
import cafeController from "./controllers/cafe.controller";
import productController from "./controllers/product.controller";

/** CAFE */

routerAdmin.get("/", cafeController.goHome);

routerAdmin
  .get("/login", cafeController.getLogin)
  .post("/login", cafeController.processLogin);

routerAdmin
  .get("/signup", cafeController.getSignup)
  .post("/signup", cafeController.processSignup);

  routerAdmin.get("/logout", cafeController.logout);
  routerAdmin.get("/check-me", cafeController.checkAuthSession);


/** Product */
routerAdmin.get(
  "/product/all",
  cafeController.verifyCafe,
  productController.getAllProducts
);
routerAdmin.post("/product/create", productController.createNewProduct);
routerAdmin.post("/product/:id", productController.updateChosenProduct);
/** User */

export default routerAdmin;