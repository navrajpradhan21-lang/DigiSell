import express from "express"
import { createProduct } from "../controllers/products.controllers.js"


const ProductRouter = express.Router()

ProductRouter.post("/create",createProduct);

export default ProductRouter;

