import express from "express";
const routerAdmin = express.Router();
import cafeController from "./controllers/cafe.controller";

/**Restaurant **/

routerAdmin.get("/", cafeController.goHome);
routerAdmin.get("/login", cafeController.getLogin);
routerAdmin.post(["/login/process"], cafeController.processLogin);

routerAdmin
.get("/signup", cafeController.getSignup)
.post("/signup", cafeController.processSignup)

/**Product */

/** User */

export default routerAdmin;