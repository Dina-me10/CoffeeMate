import express from "express";
const routerAdmin = express.Router();
import cafeController from "./controllers/cafe.controller";

routerAdmin.get("/", cafeController.goHome);
routerAdmin.get("/login", cafeController.getLogin);
routerAdmin.post(["/login/process"], cafeController.processLogin);
routerAdmin.get("/signup", cafeController.getSignup);

export default routerAdmin;