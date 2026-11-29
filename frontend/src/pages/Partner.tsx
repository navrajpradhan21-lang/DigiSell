import { useState } from 'react'
import PartnerNav from '@/components/partner/PartnerNav'
import type { PartnerTab } from '@/components/partner/PartnerNav'
import { useSelector } from 'react-redux'
import type { RootState } from '@/redux/store'
import DeactivatePanel from '@/components/partner/DeactivatePanel'
import DashboardPanel from '@/components/partner/DashboardPanel'
import ProfilePanel from '@/components/partner/ProfilePanel'
import ProductPanel from '@/components/partner/ProductPanel'
import type { IUser } from '@/App'


const Partner = () => {
  const [activeTab, setActivate] = useState<PartnerTab>("dashboard")
  const [saving, setSaving] = useState(false)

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

    }catch(error){

    }
  }




  return (
    <div className="min-h-screen bg-slate-50">
      <PartnerNav activeTab={activeTab} onTabChange={setActivate} />
      {activeTab === "dashboard" ? (<DashboardPanel />) : activeTab === "profile" ? (
        <ProfilePanel partner={partner} onSave={handleUpdatePartner} onCancel={()=>setActivate("dashboard")}/>
      ) : (
        <ProductPanel />
      )}






    </div>

  )
}

export default Partner