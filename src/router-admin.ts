import express from "express";
const routerAdmin = express.Router();
import cafeController from "./controllers/cafe.controller";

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

/** User */

export default routerAdmin;