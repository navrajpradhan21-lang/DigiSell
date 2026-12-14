import type { Product } from "./types"
import { useState } from "react"
import type { ProductLinkItem, ProductStatus, ProductType } from "./types"

interface createProductProps{
  onCreate:(product:Product)=>void
  onCancel:()=>void
}


const CreateProductForm = ({
  onCreate,
  onCancel
}:createProductProps) => {
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [description, setDescription] = useState("")
  const [type, setType] = ueState<ProductType | "">("")
  const [price, setprice] = useState("")
  const [links, setlinks] = useState<ProductLinkItem[]>([])
  const [status, setstatus] = useState<ProductStatus>("draft")

  return (
    <div>CreateProductForm</div>
  )
}

export default CreateProductForm