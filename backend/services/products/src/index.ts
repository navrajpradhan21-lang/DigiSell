import express from "express"
import dotenv from "dotenv"
import { connectDb } from "./configs/db.js"
import ProductRouter from "./routes/products.routes.js"

dotenv.config()

const app = express()
app.use(express.json())


const PORT = process.env.PORT

app.get("/",(req,res)=>{
    res.json("Hello from Digi Seller Product-Service")
})
app.use('/',ProductRouter)

app.listen(PORT,()=>{
    console.log(`Product service running on ${PORT}`)
    connectDb()
})