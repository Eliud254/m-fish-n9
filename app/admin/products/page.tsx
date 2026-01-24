"use client"

import { useState, useEffect } from "react"
import { productsApi } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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

const mockProducts = [
  {
    id: "fried-fish-1",
    name: "Fried Fish",
    description: "Whole fish fried to perfection with our signature spice blend",
    price: 500,
    image: "/fried-tilapia.jpg",
    category: "fried-fish",
    popular: true,
    stock: 50,
  },
  {
    id: "fried-omena-1",
    name: "Fried Omena",
    description: "Fresh omena (silver cyprinid) fried to crispy perfection. KSh 200 per container",
    price: 200,
    image: "/mfish-box-1.jpg",
    category: "fried-omena",
    popular: true,
    stock: 40,
  },
  {
    id: "fresh-omena-1",
    name: "Fresh Omena",
    description: "Freshly caught omena, cleaned and ready to cook. KSh 150 per container",
    price: 150,
    image: "/mfish-box-2.jpg",
    category: "fresh-omena",
    popular: true,
    stock: 60,
  },
  {
    id: "fried-fillet-1",
    name: "Fried Fillet",
    description: "Tender fish fillets fried to golden perfection",
    price: 500,
    image: "/mfish-box-3.jpg",
    category: "fried-fillet",
    popular: true,
    stock: 45,
  },
]

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    image: "/fried-tilapia.jpg",
    category: "",
    stock: "",
    popular: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const fetchedProducts = await productsApi.getAll()
        setProducts(fetchedProducts)
      } catch (error) {
        console.error('Error fetching products:', error)
        // Fallback to empty array
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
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

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const categories = [
    { value: "fried-fish", label: "Fried Fish" },
    { value: "fried-omena", label: "Fried Omena" },
    { value: "fresh-omena", label: "Fresh Omena" },
    { value: "fried-fillet", label: "Fried Fillet" },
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

    if (!formData.image.trim()) {
      newErrors.image = "Image URL is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    if (editingProduct) {
      // Update existing product
      setProducts(products.map(product => 
        product.id === editingProduct 
          ? {
              ...product,
              name: formData.name.trim(),
              description: formData.description.trim(),
              price: parseFloat(formData.price),
              image: formData.image.trim(),
              category: formData.category,
              popular: formData.popular,
              stock: parseInt(formData.stock),
            }
          : product
      ))
      setEditingProduct(null)
    } else {
      // Add new product
      const newProduct = {
        id: `${formData.category}-${Date.now()}`,
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        image: formData.image.trim(),
        category: formData.category,
        popular: formData.popular,
        stock: parseInt(formData.stock),
      }
      setProducts([...products, newProduct])
    }
    
    // Reset form
    setFormData({
      name: "",
      description: "",
      price: "",
      image: "/fried-tilapia.jpg",
      category: "",
      stock: "",
      popular: false,
    })
    setErrors({})
    setIsDialogOpen(false)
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
      setIsDialogOpen(true)
    }
  }

  const handleDelete = async (productId: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        await productsApi.delete(productId)
        setProducts(products.filter(p => p.id !== productId))
      } catch (error) {
        console.error('Error deleting product:', error)
        alert('Failed to delete product. Please try again.')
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
      image: "/fried-tilapia.jpg",
      category: "",
      stock: "",
      popular: false,
    })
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

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-600 mt-0.5">Manage your product catalog</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-red-600 hover:bg-red-700">
              <Plus className="h-3.5 w-3.5 mr-2" />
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
                  className={`w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 ${
                    errors.description ? "border-red-500" : ""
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

              {/* Image URL */}
              <div className="space-y-2">
                <Label htmlFor="image">Image URL *</Label>
                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => handleInputChange("image", e.target.value)}
                  placeholder="/fried-tilapia.jpg"
                  className={errors.image ? "border-red-500" : ""}
                />
                {errors.image && (
                  <p className="text-xs text-red-500">{errors.image}</p>
                )}
                <p className="text-xs text-gray-500">
                  Use existing images: /fried-tilapia.jpg, /mfish-box-1.jpg, /mfish-box-2.jpg, etc.
                </p>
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
                  onClick={() => {
                    setIsDialogOpen(false)
                    setFormData({
                      name: "",
                      description: "",
                      price: "",
                      image: "/fried-tilapia.jpg",
                      category: "",
                      stock: "",
                      popular: false,
                    })
                    setErrors({})
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-red-600 hover:bg-red-700">
                  Add Product
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-pulse text-gray-500">Loading products...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredProducts.map((product) => (
          <Card key={product.id} className="overflow-hidden">
            <div className="relative h-40 w-full">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
              />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{product.name}</CardTitle>
              <CardDescription className="text-xs line-clamp-2">{product.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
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
            </CardContent>
          </Card>
          ))}
        </div>
      )}
    </div>
  )
}
