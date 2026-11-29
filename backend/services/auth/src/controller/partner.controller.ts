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
        const partner = await User.findById(userId);
        if (!partner) {
            return res.status(404).json({
                success: false,
                message: "partner not found"
            })
        }

        const{name,newpartnerProfile,newpaymentDetails} = req.body;

        if(name !== undefined){
            partner.name = name.trim()
        }
        if(newpartnerProfile){
            const currentProfile = partner.partnerProfile;
            const currentSlug = partner?.partnerProfile?.slug?.trim() || "";
            const newSlug = newpartnerProfile?.slug?.trim().toLowerCase();
            
            if(currentSlug){
                // User already has a slug.
                // Slug cannot be changed.
                if(newSlug && newSlug !== currentSlug){
                    return res.status(409).json({
                        success:false,
                        field:"slug",
                        message:"Profile slug cannot be changed once created."
                    })
                }
            }else{
                // no current slug
                // No new slug
                if(!newSlug){
                    return res.status(400).json({
                        success:false,
                        field:"slug",
                        message:"Profile slug is required."
                    })
                }

                //CHECK UNIQUE SLUG 
                const existingPartner = await User.findOne({
                    "partnerProfile.slug":newSlug,
                    _id:{
                        $ne: partner._id
                        }
                })
                if(existingPartner){
                    return res.status(409).json({
                        success:false,
                        field:"slug",
                        message:"This profile slug is already taken."
                    })
                }
            }
            // CREATE COMPLETE PROFILE OBJECT 
            partner.partnerProfile = {
            slug: currentSlug || newSlug || "",

            bio: newpartnerProfile?.bio?.trim() ?? currentProfile.bio ?? "",

            website:newpartnerProfile.website?.trim()?? currentProfile.website ?? "",

            socialLinks:{
                youtube:newpartnerProfile.socialLinks?.youtube.trim() ?? currentProfile.socialLinks?.youtube ?? "",
                instagram:newpartnerProfile.socialLinks?.instagram.trim() ?? currentProfile.socialLinks?.youtube ?? "",
                linkedin: newpartnerProfile.socialLinks?.linkedin.trim() ?? currentProfile.socialLinks?.linkedin ?? "",
                github: newpartnerProfile.socialLinks?.linkedin.trim() ?? currentProfile.socialLinks?.github ?? ""
            }
            }

            if(newpaymentDetails){
                const currentPayment = partner.paymentDetails;

                partner.paymentDetails = {
                    method : newpaymentDetails.method ?? currentPayment.method ?? "upi",
                    upiId : newpaymentDetails.upiId?? currentPayment.upiId ?? "",
                    accountHolderName: newpaymentDetails.accountHolderName ?? currentPayment.accountHolderName ?? "",
                    accountNumber: newpaymentDetails.accountHolderName ?? currentPayment.accountHolderName ?? "",
                    ifscCode: newpaymentDetails.accountHolderName ?? currentPayment.ifscCode ?? "",
                }
            }     
        }
        await partner.save() 

        const updatedSession = {
            userId: partner._id,

            name:partner.name,

            email:partner.email,

            role:partner.role
        }
        // updating the session stored in redis
        await redis.set(`session:${sessionId}`,
            JSON.stringify(updatedSession) ,
            "EX",7*24*60*60
        )

        const updatedPartner = partner.toObject();

        // updating the session stored in redis
        await redis.set(`session:${partner._id}`,
            JSON.stringify(updatedPartner)
        )

        return res.status(200).json({
            success:true,
            message:"Partner profile updated successfully",
            partner:updatePartner
        })

    }catch(error:any){
        if(error?.code === 11000){
            return res.status(409).json({
                    success:false,
                    field:"slug",
                    message:"This profile slug is already taken."
            })
        }

        return res.status(500).json({
            success:false,
            message:"Failed to update partner profile"
        });

    }
}