"use client"

import { useState, useEffect } from "react"
import { productsApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Plus, Edit, Trash2, Package } from "lucide-react"
import Image from "next/image"
import { getImageUrl as getImageUrlUtil } from "@/lib/utils"

const ALL_MENU_PRODUCTS = [
  { id: "p1", name: "Whole Tilapia Wet Fry", description: "Fresh Lake Victoria tilapia simmered in fresh tomatoes, onions, garlic and coriander. Served piping hot with ugali.", price: 650, category: "fried-fish", stock: 45, image: "/fish_ugali.jpg" },
  { id: "p2", name: "Whole Tilapia Dry Fry", description: "Crispy deep-fried whole tilapia seasoned with traditional spices and sea salt.", price: 600, category: "fried-fish", stock: 38, image: "/fish_ugali.jpg" },
  { id: "p3", name: "Deep Fried Fish & Chips", description: "Golden crispy fish fillet served with thick cut French fries and homemade tartar sauce.", price: 700, category: "fried-fillet", stock: 50, image: "/fish_chips.jpg" },
  { id: "p4", name: "Fried Fish & Soft Chapati", description: "Succulent fish fry served with soft flaky layer chapatis and spicy kachumbari.", price: 600, category: "fried-fillet", stock: 30, image: "/fish_wrap.jpg" },
  { id: "p5", name: "Fish & Coconut Rice", description: "Coastal-style fish curry in rich coconut cream served with fragrant basmati coconut rice.", price: 750, category: "fried-fillet", stock: 25, image: "/coastal_rice.jpg" },
  { id: "p6", name: "Crispy Omena & Soft Chapati", description: "Spiced Lake Victoria Omena sautéed with onions and bell peppers served with 2 hot chapatis.", price: 450, category: "fried-omena", stock: 40, image: "/fish_burger.jpg" },
  { id: "p7", name: "m-FISH Seafood Burger", description: "Crispy fish patty with melted cheddar, lettuce and tangy house sauce on a toasted brioche bun.", price: 550, category: "fried-fillet", stock: 40, image: "/fish_burger.jpg" },
  { id: "p8", name: "m-FISH Seafood Pizza", description: "Hand-tossed pizza topped with smoked fish flakes, mozzarella, bell peppers and sweet corn.", price: 1200, category: "fried-fillet", stock: 20, image: "/fish_pizza.jpg" },
  { id: "p9", name: "Lake Victoria Whole Fish Platter", description: "Large jumbo whole Tilapia with ugali, chips, extra kachumbari & tartar dip.", price: 1200, category: "platters", stock: 25, image: "/fish_platter.jpg" },
  { id: "p10", name: "Grilled Fish Family Platter", description: "Whole grilled tilapia, 2 fillet portions, coconut rice, fries, ugali, kachumbari and soda.", price: 2400, category: "platters", stock: 15, image: "/fish_platter.jpg" },
  { id: "p11", name: "Smoked Salmon & Fresh Salad", description: "Artisanal cold-smoked salmon slices over crisp garden greens and lemon dressing.", price: 850, category: "fried-fillet", stock: 30, image: "/fish_pizza.jpg" },
  { id: "p12", name: "Crispy Fried Omena & Ugali", description: "Sun-dried Lake Victoria omena deep fried with onions, green pepper and spices.", price: 350, category: "fried-omena", stock: 60, image: "/fried-tilapia.jpg" },
  { id: "p13", name: "Fresh Lake Victoria Omena", description: "Freshly harvested whole omena ready for home cooking or wet fry preparation.", price: 300, category: "fresh-omena", stock: 80, image: "/fried-tilapia.jpg" },
  { id: "p14", name: "Grilled Nile Perch Fillet", description: "Tender boneless Nile Perch fillet seasoned with lemon herb butter.", price: 850, category: "fried-fillet", stock: 25, image: "/fish_chips.jpg" },
  { id: "p15", name: "Fresh Mango Juice", description: "100% freshly squeezed passion and mango nectar without added sugar.", price: 150, category: "drinks", stock: 100, image: "/coastal_rice.jpg" },
  { id: "p16", name: "Fresh Passion Juice", description: "Refreshing tropical passion fruit juice served chilled.", price: 150, category: "drinks", stock: 100, image: "/coastal_rice.jpg" },
  { id: "p17", name: "Dawa Special (Ginger, Lime & Honey)", description: "Traditional Kenyan immunity tonic made with fresh ginger root, lime juice and organic honey.", price: 200, category: "drinks", stock: 75, image: "/coastal_rice.jpg" },
  { id: "p18", name: "Coca-Cola 500ml", description: "Ice-cold classic Coca-Cola PET bottle.", price: 80, category: "drinks", stock: 150, image: "/coastal_rice.jpg" },
]

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Ensure products is always an array
  const safeProducts = Array.isArray(products) && products.length > 0 ? products : ALL_MENU_PRODUCTS
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    category: "",
    stock: "",
    popular: false,
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  // Fetch products from API with real-time polling
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError(null)
        const fetchedProducts = await productsApi.getAll().catch(() => [])
        const finalProducts = Array.isArray(fetchedProducts) && fetchedProducts.length > 0 ? fetchedProducts : ALL_MENU_PRODUCTS
        setProducts(finalProducts)
      } catch (error: any) {
        console.error('Error fetching products:', error)
        setProducts(ALL_MENU_PRODUCTS)
      } finally {
        setLoading(false)
      }
    }

    // Initial fetch
    fetchProducts()

    // Poll every 10 seconds for real-time updates
    const interval = setInterval(fetchProducts, 10000)

    return () => clearInterval(interval)
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatCategory = (category: string) => {
    return category
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  const filteredProducts = safeProducts.filter(product =>
    product && product.name && product.description &&
    (product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const categories = [
    { value: "fried-fish", label: "Fried Fish" },
    { value: "fried-omena", label: "Fried Omena" },
    { value: "fresh-omena", label: "Fresh Omena" },
    { value: "fried-fillet", label: "Fried Fillet" },
    { value: "platters", label: "Seafood Platters" },
    { value: "drinks", label: "Beverages & Drinks" },
  ]

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required"
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required"
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = "Valid price is required"
    }

    if (!formData.category) {
      newErrors.category = "Category is required"
    }

    if (!formData.stock || parseInt(formData.stock) < 0) {
      newErrors.stock = "Valid stock quantity is required"
    }

    // Only require image file for new products (not when editing)
    if (!editingProduct && !imageFile) {
      newErrors.image = "Product image is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setSaving(true)
    try {
      // Require image file for new products
      if (!editingProduct && !imageFile) {
        setErrors({ image: "Product image is required" })
        return
      }

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        image: editingProduct && !imageFile ? formData.image : '', // Keep existing image if editing without new upload
        category: formData.category,
        popular: formData.popular,
        stock: parseInt(formData.stock),
      }

      if (editingProduct) {
        // Update existing product
        const updatedProduct = await productsApi.update(editingProduct, productData, imageFile || undefined)
        setProducts(safeProducts.map(product =>
          product.id === editingProduct ? updatedProduct : product
        ))
        setEditingProduct(null)
      } else {
        // Add new product
        const newProduct = await productsApi.create(productData, imageFile || undefined)
        setProducts([newProduct, ...safeProducts])
      }

      // Reset form
      setFormData({
        name: "",
        description: "",
        price: "",
        image: "",
        category: "",
        stock: "",
        popular: false,
      })
      setImageFile(null)
      setImagePreview(null)
      setErrors({})
      setIsDialogOpen(false)
    } catch (error: any) {
      console.error('Error saving product:', error)
      const errorMessage = error.message || 'Failed to save product. Please try again.'
      alert(errorMessage)
      if (errorMessage.includes('Authentication credentials') || errorMessage.includes('log in') || errorMessage.includes('expired')) {
        window.location.href = '/admin/login'
      }
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (productId: string) => {
    const product = products.find(p => p.id === productId)
    if (product) {
      setEditingProduct(productId)
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        image: product.image,
        category: product.category,
        stock: product.stock.toString(),
        popular: product.popular,
      })
      setImageFile(null)
      // Show existing product image as preview
      setImagePreview(product.image ? getImageUrlUtil(product.image) : null)
      setIsDialogOpen(true)
    }
  }

  const handleDelete = async (productId: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        await productsApi.delete(productId)
        setProducts(safeProducts.filter(p => p.id !== productId))
      } catch (error: any) {
        console.error('Error deleting product:', error)
        const msg = error?.message || 'Failed to delete product. Please try again.'
        alert(msg)
        if (msg.includes('Authentication credentials') || msg.includes('log in') || msg.includes('expired')) {
          window.location.href = '/admin/login'
        }
      }
    }
  }

  const handleCancel = () => {
    setIsDialogOpen(false)
    setEditingProduct(null)
    setFormData({
      name: "",
      description: "",
      price: "",
      image: "",
      category: "",
      stock: "",
      popular: false,
    })
    setImageFile(null)
    setImagePreview(null)
    setErrors({})
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Products</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Manage your product catalog</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-gray-900 hover:bg-gray-800 text-white font-semibold shadow-sm px-4">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              <DialogDescription>
                {editingProduct
                  ? "Update the product details below"
                  : "Fill in the details to add a new product to your catalog"
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Product Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="e.g., Classic Fried Fish"
                    className={errors.name ? "border-red-500" : ""}
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500">{errors.name}</p>
                  )}
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleInputChange("category", value)}
                  >
                    <SelectTrigger className={errors.category ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-xs text-red-500">{errors.category}</p>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe your product..."
                  rows={3}
                  className={`w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 ${errors.description ? "border-red-500" : ""
                    }`}
                />
                {errors.description && (
                  <p className="text-xs text-red-500">{errors.description}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Price */}
                <div className="space-y-2">
                  <Label htmlFor="price">Price (KES) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleInputChange("price", e.target.value)}
                    placeholder="850"
                    className={errors.price ? "border-red-500" : ""}
                  />
                  {errors.price && (
                    <p className="text-xs text-red-500">{errors.price}</p>
                  )}
                </div>

                {/* Stock */}
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock Quantity *</Label>
                  <Input
                    id="stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => handleInputChange("stock", e.target.value)}
                    placeholder="50"
                    className={errors.stock ? "border-red-500" : ""}
                  />
                  {errors.stock && (
                    <p className="text-xs text-red-500">{errors.stock}</p>
                  )}
                </div>
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label htmlFor="image_file">Product Image *</Label>
                <div className="space-y-3">
                  {/* File Upload */}
                  <div>
                    <Input
                      id="image_file"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className={`cursor-pointer ${errors.image ? "border-red-500" : ""}`}
                      required={!editingProduct}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {editingProduct
                        ? "Upload a new image to replace the current one (optional)"
                        : "Upload a product image (JPG, PNG, or other image format) *"}
                    </p>
                    {errors.image && (
                      <p className="text-xs text-red-500 mt-1">{errors.image}</p>
                    )}
                  </div>

                  {/* Image Preview */}
                  {imagePreview && (
                    <div className="relative w-full h-48 rounded-md border border-gray-200 overflow-hidden">
                      <Image
                        src={imagePreview.startsWith('data:') || imagePreview.startsWith('http')
                          ? imagePreview
                          : getImageUrlUtil(imagePreview)}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Popular Checkbox */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="popular"
                  checked={formData.popular}
                  onChange={(e) => handleInputChange("popular", e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                />
                <Label htmlFor="popular" className="text-sm font-normal cursor-pointer">
                  Mark as Popular Product
                </Label>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-gray-900 hover:bg-gray-800 text-white font-semibold"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="premium-card p-4">
        <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-pulse text-gray-500">Loading products...</div>
        </div>
      ) : error ? (
        <div className="premium-card p-6">
            <div className="text-center py-8">
              <div className="text-red-600 font-semibold mb-2">Connection Error</div>
              <p className="text-sm text-gray-600 mb-4">{error}</p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left max-w-2xl mx-auto">
                <p className="text-sm font-semibold text-yellow-800 mb-2">To fix this:</p>
                <ol className="text-xs text-yellow-700 list-decimal list-inside space-y-1">
                  <li>Open a terminal and navigate to the <code className="bg-yellow-100 px-1 rounded">backend</code> folder</li>
                  <li>Run: <code className="bg-yellow-100 px-1 rounded">python manage.py migrate</code> (if you haven't already)</li>
                  <li>Run: <code className="bg-yellow-100 px-1 rounded">python manage.py runserver</code></li>
                  <li>Make sure the server is running on <code className="bg-yellow-100 px-1 rounded">http://localhost:8000</code></li>
                </ol>
              </div>
            </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="premium-card overflow-hidden flex flex-col">
              <div className="relative h-48 w-full border-b border-gray-100">
                <Image
                  src={getImageUrlUtil(product.image)}
                  alt={product.name}
                  fill
                  className="object-cover"
                  onError={(e) => {
                    // Hide image if it fails to load
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                  }}
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="mb-4">
                  <h3 className="text-base font-bold text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 font-medium leading-relaxed">{product.description}</p>
                </div>
                <div className="mt-auto space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">{formatCurrency(product.price)}</span>
                    <span className="text-xs text-gray-500">{formatCategory(product.category)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <Package className="h-3.5 w-3.5 text-gray-400" />
                    <span>Stock: {product.stock}</span>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-xs h-8"
                      onClick={() => handleEdit(product.id)}
                    >
                      <Edit className="h-3 w-3 mr-1.5" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 h-8 px-2"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
