import express from "express";
import { getPartner, updatePartner } from "../controller/partner.controller.js";

const partnerRouter = express.Router();

partnerRouter.get("/get",getPartner);
partnerRouter.patch("/update",updatePartner);

export default partnerRouter;
