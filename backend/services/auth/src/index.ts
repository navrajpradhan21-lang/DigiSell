import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { connectDb } from './config/db.js';
import authRouter from './routes/auth.routes.js';
import adminRouter from './routes/admin.route.js';
import partnerRouter from './routes/partner.route.js';


dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());



const PORT = Number(process.env.PORT) || 8001;


app.get('/',(req,res)=>{
    res.json("Hello from DigiSeller AuthService")
})
app.use("/",authRouter);
app.use("/admin",adminRouter);
app.use("/partner",partnerRouter);


const startServer = async () => {
    await connectDb();

    app.listen(PORT, () => {
        console.log(`AuthService started at ${PORT}`);
    });
};

startServer().catch((error) => {
    console.error('Failed to start AuthService:', error);
    process.exit(1);
});
