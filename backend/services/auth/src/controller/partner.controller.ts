import { Request, Response } from "express";
import User from "../model/user.model.js";
import redis from "../../../../shared/redis/redis.js";


export const getPartner = async (req: Request, res: Response) => {
    try {
        const  sessionId  = req.cookies?.session;
        if (!sessionId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        const session = await redis.get(`session:${sessionId}`)
        if (!session) {
            return res.status(401).json({
                success: false,
                message: "Session Expired"
            })
        }
        const sessionData = JSON.parse(session) // converting string back to JSON
        const userId = sessionData.userId

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid session"
            })
        }
        // searching in Redis;
        const cachedData = await redis.get(`partner:${userId}`)
        if(cachedData){
                
            return res.status(200).json({
                success:true,
                data:"Cached",
                partner:JSON.parse(cachedData)
            })

        }

        const partner = await User.findById( userId )

        if (!partner) {
            return res.status(404).json({
                success: false,
                message: "partner not found"
            })
        }
        // setting Data in redis
        await redis.set(`partner:${userId}`,JSON.stringify(partner),"EX",7*24*60*60)

        return res.status(200).json({
            success:true,
            data:"mongoDb",
            partner
        })

    } catch (error) {

    }
}

// update partner 
export const updatePartner = async(req:Request,res:Response)=>{
    try{
        const sessionId = req.cookies?.session;
        if(!sessionId){
            return res.status(401).json({
                success:false,
                message:"Unauthorized"
            })
        }
        const session = await redis.get(`session:${sessionId}`)
        if(!session){
               return res.status(401).json({
                success:false,
                message:"Unauthorized"
            })
        }
        const sessionData = JSON.parse(session) // converting string back to JSON
        const userId = sessionData.userId

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid session"
            })
        }
        // Find User 
        const partner = await User.findById(userId)
        if (!partner) {
            return res.status(404).json({
                success: false,
                message: "partner not found"
            })
        }

        const{name,partnerProfile,paymentDetails} = req.body;
        if(name !== undefined){
            partner.name = name.trim()
        }
        if(partnerProfile){
            const currentProfile = partner.partnerProfile;
            
        }



        
    }catch(error){

    }
}