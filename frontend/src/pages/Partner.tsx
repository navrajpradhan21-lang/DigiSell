import { useState } from 'react'
import PartnerNav from '@/components/partner/PartnerNav'
import type { PartnerTab } from '@/components/partner/PartnerNav'
import { useDispatch, useSelector } from 'react-redux'
import api from "@/utils/axios"
import {type AppDispatch, type RootState } from '@/redux/store'
import DeactivatePanel from '@/components/partner/DeactivatePanel'
import DashboardPanel from '@/components/partner/DashboardPanel'
import ProfilePanel from '@/components/partner/ProfilePanel'
import ProductPanel from '@/components/partner/ProductPanel'
import type { IUser } from '@/App'
import { setPartner } from '@/redux/userSlice'
import { toast } from 'sonner'


const Partner = () => {
  const [activeTab, setActivate] = useState<PartnerTab>("dashboard")
  const [saving, setSaving] = useState(false)
  const dispatch = useDispatch<AppDispatch>()

  const { partner } = useSelector((state: RootState) => state.user) // from redux 
  // Loading animation
  if (!partner) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="
        h-10 
        w-10 animate-spin rounded-full border-4 
        border-indigo-600
         border-t-transparent
         "/>
      </div>
    )
  }

  if (partner.isActive === false) {
    <DeactivatePanel />
  }

  const handleUpdatePartner = async(data:IUser) =>{
    try{
      setSaving(true)
      const response = await api.patch("/api/auth/partner/update",
        {
          name:data.name,
          newPartnerProfile:{
            slug:data.partnerProfile?.slug ?? "",
            bio:data.partnerProfile?.bio ?? "",
            website:data.partnerProfile?.website ?? "",
            socialLinks:{
              youtube: data.partnerProfile?.socialLinks?.youtube ?? "",
              instagram: data.partnerProfile?.socialLinks?.instagram ?? "",
              linkedin: data.partnerProfile?.socialLinks?.linkedin ?? "",
              github: data.partnerProfile?.socialLinks?.github ?? "",
            },
          },
          paymentDetails:{
              method: data.paymentDetails?.method ?? "upi",
              upiId: data.paymentDetails?.upiId ?? "",
              accountHolderName: data.paymentDetails?.accountHolderName ?? "",
              accountNumber: data.paymentDetails?.accountNumber ?? "",
              ifscCode: data.paymentDetails?.ifscCode ?? "",

            },
        })
        console.log(response.data)
        if(response.data.success && response.data.partner){
          const updatedPartner = response.data.partner 
          dispatch(setPartner(updatedPartner))
          setActivate("dashboard")
          toast.success("Profile Updated")
        }else{
          toast.error(response.data.message || "Partner update returned no partner data")
        }
        setSaving(false)
        

    }catch(error:any){
      console.error(
        "Update partner profile error:",
        error
      )
      setSaving(false)
      // SLUG ALREADY EXISTS
      if(
        error?.response?.status === 409 && 
        error?.response?.data?.field === "slug"
      ){
        toast.error(
          error.response.data.message||
          "This profile slug is already taken"
        )
        return; 
      }
      // OTHER APII ERROR 
      toast.error(
        error?.response?.data?.message ||
        "Failed to update partner profile"
      );
      
    }
  }
  return (
    <div className="min-h-screen bg-slate-50">
      <PartnerNav activeTab={activeTab} onTabChange={setActivate} />
      {activeTab === "dashboard" ? (<DashboardPanel />) : activeTab === "profile" ? (
        <ProfilePanel partner={partner} onSave={handleUpdatePartner} onCancel={()=>setActivate("dashboard")} saving={saving}/>
      ) : (
        <ProductPanel />
      )}
    </div>

  )
}

export default Partner