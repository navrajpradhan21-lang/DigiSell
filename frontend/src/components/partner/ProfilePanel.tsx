import type { IUser } from "@/App";
import { ExternalLink, Globe } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { FaYoutube } from "react-icons/fa";
import { FaInstagram } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa";
import { FaGithub } from "react-icons/fa";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Badge } from "../ui/badge";

interface ProfilePanelProps {
  partner: IUser;
  onSave: (data: IUser) => void,
  onCancel?: () => void;
  saving: boolean
}
const BIO_MAX_LENGTH = 500;

const ProfilePanel = ({
  partner,
  onSave,
  onCancel,
  saving = false
}: ProfilePanelProps) => {

  const [form, setForm] = useState<IUser>(partner);


  //Update user
  const updateUser = (
    key: "name",
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value
    }))
  };

  // Update Profile
  const updateProfile = (
    key: "slug" | "bio" | "website",
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      partnerProfile: { ...prev.partnerProfile, [key]: value }
    }));
  }

  // updateSocialLinks
  const updateSocialLinks = (
    key: "youtube" | "instagram" | "Linkedin" | "github",
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      partnerProfile: {
        ...prev.partnerProfile,
        socialLinks: { ...prev.partnerProfile.socialLinks, [key]: value }
      },

    }))
  }
  // Update payment
  const updatePayment = (
    key: "method" | "upiId" | "accountHolderName" | "accountNumber" | "ifscCode",
    value: string) => {
    setForm((prev) => ({
      ...prev
      ,
      paymentDetails: {
        ...prev.paymentDetails,
        [key]: key === "method" ? (value as "upi" | "bank") : value

      }

    }))

  }


  return (
    <div className="mx-auto max-w-3xl px-8 py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Complete Your Partner Profile</h1>
          <p className="mt-1 text-slate-500">Set up your profile and payment details to start selling digital products on DigiSeller.</p>

        </div>
        {partner?.partnerProfile?.slug &&
          <Button className="shrink-0">
            <ExternalLink className="mr-2 w-4 h-4" />
            View Public Profile

          </Button>}
      </div>
      <Card>
        <CardContent className="space-y-10 py-8">
          <section className="space-y-5">
            <h2 className="border-b pb-3 text-lg font-semibold">Basic Information</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">
                  Full name{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Input id="name" value={form.name} onChange={(e) => updateUser("name", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={form.email} type="email" disabled />
              </div>
            </div>

          </section>

          <section className="space-y-5">

            <h2 className="border-b pb-3 text-lg font-semibold">Partner Profile</h2>
            {/* Profile-slug-url */}
            <div className="space-y-1.5">
              <Label htmlFor="profile-slug">
                Profile Slug{" "}
                <span className="text-red-500">*</span>
              </Label>
              <div className="flex items-center rounded-md border bg-white overflow-hidden focus-within:right-1 focus-within:ring-indigo-500 ">
                <span className="text-sm text-slate-400 whitespace-nowrap pl-3">DigiSeller/profile/</span>
                <Input id="profile-slug" placeholder="your-profile-name"
                  value={form.partnerProfile?.slug ?? ""}
                  onChange={(e) => updateProfile("slug", e.target.value)}
                  className="border-0 focus-visible:ring-0 shadow-none" />
              </div>
              <p className="text-xs text-slate-400">This will be used as your public partner profile URL</p>
            </div>
            {/* BIO */}
            <div className="space-y-1.5">
              <div className="flex justify-between" >
                <Label htmlFor="bio">
                  Bio {""}
                  <span className="text-red-500">*</span>
                </Label>
                <span className="text-xs text-slate-400">{(form.partnerProfile.bio ?? "").length}/{BIO_MAX_LENGTH}</span>

              </div>
              <Textarea id="bio" rows={4} maxLength={BIO_MAX_LENGTH}
                value={form.partnerProfile.bio}
                onChange={(e) => updateProfile("bio", e.target.value)} />

            </div>
            {/*Website*/}
            <div className="space-y-1.5">
              <Label htmlFor="website">
                Website
              </Label>
              <div className="relative">
                <Globe className="absolute top-1/2 h-4 w-4 left-3 -translate-y-1/2 text-slate-400" />
                <Input id="website" className="pl-9" value={form.partnerProfile?.website ?? ""}
                  onChange={(e) => updateProfile("website", e.target.value)} />
              </div>
            </div>
          </section>

          {/* SocialLinks */}

          <section className="space-y-5">
            <h2 className="border-b pb-3 text-lg font-semibold">Social Links</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="youtube">Youtube</Label>
                <div className="relative">
                  <FaYoutube className="absolute top-1/2 h-4 w-4 left-3 -translate-y-1/2 text-slate-400" />
                  <Input id="youtube" className="pl-9" value={form.partnerProfile?.socialLinks?.youtube ?? ""}
                    onChange={(e) => updateSocialLinks("youtube", e.target.value)} />
                </div>
              </div>

              {/*instagram  */}
              <div className="space-y-1.5">
                <Label htmlFor="instagram">Instagram</Label>
                <div className="relative">
                  <FaInstagram className="absolute top-1/2 h-4 w-4 left-3 -translate-y-1/2 text-slate-400" />
                  <Input id="instagram" className="pl-9" value={form.partnerProfile?.socialLinks?.instagram ?? ""}
                    onChange={(e) => updateSocialLinks("instagram", e.target.value)} />
                </div>
              </div>

              {/* Linkedin */}
              <div className="space-y-1.5">
                <Label htmlFor="linkedin">Linkdin</Label>
                <div className="relative">
                  <FaLinkedin className="absolute top-1/2 h-4 w-4 left-3 -translate-y-1/2 text-slate-400" />
                  <Input id="linkedin" className="pl-9" value={form.partnerProfile?.socialLinks?.linkedin ?? ""}
                    onChange={(e) => updateSocialLinks("Linkedin", e.target.value)} />
                </div>
              </div>

              {/* Github */}
              <div className="space-y-1.5">
                <Label htmlFor="github">Github</Label>
                <div className="relative">
                  <FaGithub className="absolute top-1/2 h-4 w-4 left-3 -translate-y-1/2 text-slate-400" />
                  <Input id="youtube" className="pl-9" value={form.partnerProfile?.socialLinks?.github ?? ""}
                    onChange={(e) => updateSocialLinks("github", e.target.value)} />
                </div>
              </div>
            </div>
          </section>
          {/* upi */}
          <section className="space-y-5">
            <h2 className="border-b pb-3 text-lg font-semibold">Payment Details</h2>
            <RadioGroup value={form.paymentDetails?.method}
              onValueChange={(value) => updatePayment("method", value)}
              className="flex gap-6">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="upi" id="upi" />
                <Label htmlFor="upi">UPI</Label>

              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="bank" id="upi" />
                <Label htmlFor="bank">BANK</Label>
              </div>
              {form.paymentDetails?.method === "upi" ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="upiId">
                      UPI ID{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input id="upiId" value={form.paymentDetails?.upiId ?? ""} onChange={(e) => updatePayment("upiId", e.target.value)} />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="accountHolderName">
                      AccountHolderName{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input id="accountHolderName" value={form.paymentDetails?.accountHolderName ?? ""} onChange={(e) => updatePayment("accountHolderName", e.target.value)} />
                  </div>

                </div>

              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="accountHolderName">
                      AccountHolderName{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input id="accountHolderName" value={form.paymentDetails?.accountHolderName ?? ""} onChange={(e) => updatePayment("accountHolderName", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="accountNumber">
                      AccountNo{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input id="accountNumber" value={form.paymentDetails?.accountNumber ?? ""} onChange={(e) => updatePayment("accountNumber", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ifscCode">
                      IFSC CODE{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input id="ifscCode" value={form.paymentDetails?.ifscCode ?? ""} onChange={(e) => updatePayment("ifscCode", e.target.value)} />
                  </div>
                </div>
              )}

            </RadioGroup>
          </section>

            {/*Status Bar  */}
          <div className="flex rounded-lg bg-indigo-50 px-4 py-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">Status:</span>
            </div>
            <Badge className="bg-indigo-100 text-indigo-700">
              {form.isActive?"ACTIVE":"INACTIVE"}
            </Badge>
          </div>

          <div className="flex justify-end gap-2 border-t pt-6">
            <Button variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
            <Button className="bg-indigo-500 hover:bg-indigo-700" 
            disabled={saving} onClick={()=>onSave?.(form)}>
              {saving ? "Saving..":"Save & Continue"}
            </Button>
          </div>





        </CardContent>

      </Card>

    </div>
  )
}

export default ProfilePanel