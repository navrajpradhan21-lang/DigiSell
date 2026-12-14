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

    } catch (error:any) {
        return res.status(500).json({
            success:false,
            message:error.message
        })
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

        const { name, newPartnerProfile, paymentDetails } = req.body;

        if(name !== undefined){
            partner.name = name.trim()
        }
        if(newPartnerProfile){
            const currentProfile = partner.partnerProfile;
            const currentSlug = partner?.partnerProfile?.slug?.trim() || "";
            const newSlug = newPartnerProfile?.slug?.trim().toLowerCase();
            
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

            bio: newPartnerProfile?.bio?.trim() ?? currentProfile.bio ?? "",

            website:newPartnerProfile.website?.trim()?? currentProfile.website ?? "",

            socialLinks:{
                youtube:newPartnerProfile.socialLinks?.youtube?.trim() ?? currentProfile.socialLinks?.youtube ?? "",
                instagram:newPartnerProfile.socialLinks?.instagram?.trim() ?? currentProfile.socialLinks?.instagram ?? "",
                linkedin: newPartnerProfile.socialLinks?.linkedin?.trim() ?? currentProfile.socialLinks?.linkedin ?? "",
                github: newPartnerProfile.socialLinks?.github?.trim() ?? currentProfile.socialLinks?.github ?? ""
            }
            }

            if(paymentDetails){
                const currentPayment = partner.paymentDetails;

                partner.paymentDetails = {
                    method : paymentDetails.method ?? currentPayment.method ?? "upi",
                    upiId : paymentDetails.upiId ?? currentPayment.upiId ?? "",
                    accountHolderName: paymentDetails.accountHolderName ?? currentPayment.accountHolderName ?? "",
                    accountNumber: paymentDetails.accountNumber ?? currentPayment.accountNumber ?? "",
                    ifscCode: paymentDetails.ifscCode ?? currentPayment.ifscCode ?? "",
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

        await redis.set(`partner:${userId}`, JSON.stringify(updatedPartner), "EX", 7 * 24 * 60 * 60)

        return res.status(200).json({
            success:true,
            message:"Partner profile updated successfully",
            partner: updatedPartner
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