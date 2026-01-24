"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, CreditCard, Phone, MapPin, Check, ShoppingBag, Truck, ChevronRight, Lock, Shield, Clock, ChevronDown, User, Trash2, X } from "lucide-react"
import { useCart } from "@/components/cart-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatPrice } from "@/lib/utils"
import { ordersApi } from "@/lib/api"

// Nairobi delivery zones - Based on distance from Lucky Summer
// Base location: Lucky Summer (Free delivery)
const deliveryZones = [
  // Lucky Summer Area (Base - Free)
  { id: "lucky-summer", name: "Lucky Summer", fee: 0 },
  
  // Nearby Areas (0-5km from Lucky Summer)
  { id: "kasarani", name: "Kasarani", fee: 70 },
  { id: "mirema", name: "Mirema", fee: 70 },
  { id: "roysambu", name: "Roysambu", fee: 70 },
  { id: "mathare", name: "Mathare", fee: 70 },
  { id: "garden-estate", name: "Garden Estate", fee: 100 },
  { id: "kasarani-extension", name: "Kasarani Extension", fee: 80 },
  { id: "claycity", name: "Clay City", fee: 80 },
  
  // North Nairobi (5-10km)
  { id: "pangani", name: "Pangani", fee: 100 },
  { id: "eastleigh", name: "Eastleigh", fee: 100 },
  { id: "hurlingham", name: "Hurlingham", fee: 120 },
  { id: "kilimani", name: "Kilimani", fee: 120 },
  { id: "kilimani-extension", name: "Kilimani Extension", fee: 120 },
  { id: "parklands", name: "Parklands", fee: 120 },
  { id: "parklands-west", name: "Parklands West", fee: 120 },
  { id: "westlands", name: "Westlands", fee: 130 },
  { id: "westlands-north", name: "Westlands North", fee: 130 },
  { id: "westlands-south", name: "Westlands South", fee: 130 },
  { id: "westlands-extension", name: "Westlands Extension", fee: 130 },
  
  // Central Nairobi (10-15km)
  { id: "nairobi-cbd", name: "Nairobi CBD", fee: 150 },
  { id: "industrial-area", name: "Industrial Area", fee: 150 },
  { id: "nairobi-west", name: "Nairobi West", fee: 150 },
  { id: "south-b", name: "South B", fee: 150 },
  { id: "south-c", name: "South C", fee: 150 },
  { id: "lavington", name: "Lavington", fee: 160 },
  { id: "kileleshwa", name: "Kileleshwa", fee: 160 },
  { id: "spring-valley", name: "Spring Valley", fee: 140 },
  
  // Mid-distance Areas (15-20km)
  { id: "embakasi", name: "Embakasi", fee: 180 },
  { id: "donholm", name: "Donholm", fee: 180 },
  { id: "buruburu", name: "Buruburu", fee: 180 },
  { id: "kawangware", name: "Kawangware", fee: 180 },
  { id: "kangemi", name: "Kangemi", fee: 180 },
  { id: "uthiru", name: "Uthiru", fee: 180 },
  { id: "lower-kabete", name: "Lower Kabete", fee: 190 },
  { id: "kabete", name: "Kabete", fee: 190 },
  { id: "langata", name: "Langata", fee: 190 },
  
  // Further Areas (20-25km)
  { id: "kayole", name: "Kayole", fee: 220 },
  { id: "dandora", name: "Dandora", fee: 220 },
  { id: "gigiri", name: "Gigiri", fee: 200 },
  { id: "muthaiga", name: "Muthaiga", fee: 200 },
  { id: "loresho", name: "Loresho", fee: 200 },
  { id: "rosslyn", name: "Rosslyn", fee: 200 },
  { id: "kitisuru", name: "Kitisuru", fee: 200 },
  { id: "karen", name: "Karen", fee: 250 },
  { id: "rongai", name: "Rongai", fee: 250 },
  
  // Far Areas (25km+)
  { id: "ruiru", name: "Ruiru", fee: 280 },
  { id: "ngong", name: "Ngong", fee: 300 },
  { id: "kiserian", name: "Kiserian", fee: 320 },
  { id: "airport", name: "JKIA / Airport Area", fee: 280 },
  { id: "syokimau", name: "Syokimau", fee: 300 },
  { id: "athiriver", name: "Athi River", fee: 350 },
]

// Payment methods
const paymentMethods = [
  { 
    id: "mpesa", 
    name: "M-Pesa", 
    description: "Pay via M-Pesa mobile money",
    icon: <Phone className="h-5 w-5 text-green-600" />,
    bgColor: "bg-green-100",
    borderColor: "border-green-500",
    buttonText: "Pay with M-Pesa"
  },
  { 
    id: "card", 
    name: "Credit/Debit Card", 
    description: "Secure payment with card",
    icon: <CreditCard className="h-5 w-5 text-blue-600" />,
    bgColor: "bg-blue-100",
    borderColor: "border-blue-500",
    buttonText: "Pay with Card"
  },
  { 
    id: "cash", 
    name: "Cash on Delivery", 
    description: "Pay when your order arrives",
    icon: <CreditCard className="h-5 w-5 text-gray-600" />,
    bgColor: "bg-gray-100",
    borderColor: "border-gray-500",
    buttonText: "Pay on Delivery"
  }
]

export function CheckoutClient() {
  const router = useRouter()
  const { cart, clearCart, removeFromCart } = useCart()
  const [selectedZone, setSelectedZone] = useState(deliveryZones.find(z => z.id === "lucky-summer") || deliveryZones[0])
  const [paymentMethod, setPaymentMethod] = useState("mpesa")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState("")
  const [placedOrderPhone, setPlacedOrderPhone] = useState("")
  const [step, setStep] = useState(1) // 1: Info, 2: Review, 3: Payment
  
  // Form state - must be declared before any conditional returns
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    address: "",
    deliveryInstructions: ""
  })
  
  // Payment phone number (for M-Pesa)
  const [paymentPhone, setPaymentPhone] = useState("")
  
  // Redirect to menu if cart is empty
  useEffect(() => {
    if (cart.items.length === 0 && !orderPlaced) {
      router.push("/menu")
    }
  }, [cart.items.length, orderPlaced, router])
  
  // Handle item removal with confirmation
  const handleRemoveItem = (itemId: string, itemName: string) => {
    if (confirm(`Remove ${itemName} from your order?`)) {
      removeFromCart(itemId)
    }
  }
  
  // Show loading/redirect message if cart is empty
  if (cart.items.length === 0 && !orderPlaced) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="max-w-md mx-auto">
          <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Redirecting you to the menu...</p>
          <Link href="/menu">
            <Button className="bg-red-600 hover:bg-red-700">
              Go to Menu
            </Button>
          </Link>
        </div>
      </div>
    )
  }
  
  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }
  
  // Handle zone selection
  const handleZoneChange = (zoneId: string) => {
    const zone = deliveryZones.find(z => z.id === zoneId)
    if (zone) {
      setSelectedZone(zone)
    }
  }
  
  // Calculate totals
  const subtotal = cart.total
  const deliveryFee = selectedZone.fee
  const total = subtotal + deliveryFee
  
  // Handle next step
  const handleNextStep = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault()
    }
    
    // Validate step 1 before proceeding
    if (step === 1) {
      if (!formData.fullName.trim()) {
        alert("Please enter your full name")
        return
      }
      if (!formData.phoneNumber.trim()) {
        alert("Please enter your phone number")
        return
      }
      if (!formData.address.trim()) {
        alert("Please enter your delivery address")
        return
      }
      if (!selectedZone) {
        alert("Please select a delivery zone")
        return
      }
      setStep(2)
    } else if (step === 2) {
      setStep(3)
    }
    window.scrollTo(0, 0)
  }
  
  // Handle previous step
  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1)
      window.scrollTo(0, 0)
    }
  }
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate payment phone for M-Pesa
    if (paymentMethod === "mpesa" && !paymentPhone.trim()) {
      alert("Please enter your M-Pesa phone number")
      return
    }
    
    setIsSubmitting(true)
    
    try {
      // Simulate payment processing (this is where actual payment would happen)
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const clientPhone = paymentMethod === "mpesa" ? paymentPhone : formData.phoneNumber
      
      // Submit order to Django API
      const orderData = {
        customer: formData.fullName,
        email: "", // Can be added later if needed
        phone: clientPhone,
        items: cart.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        subtotal: subtotal,
        deliveryFee: deliveryFee,
        address: `${formData.address}, ${selectedZone.name}`,
        deliveryZone: selectedZone.name,
        deliveryInstructions: formData.deliveryInstructions || "",
        paymentMethod: paymentMethod,
      }
      
      const createdOrder = await ordersApi.create(orderData)
      
      setIsSubmitting(false)
      setPlacedOrderId(createdOrder.id)
      setPlacedOrderPhone(clientPhone) // Store client phone for display
      setOrderPlaced(true) // Show payment complete screen ONLY after payment is done
      clearCart()
    } catch (error) {
      console.error('Error creating order:', error)
      alert('Failed to place order. Please try again.')
      setIsSubmitting(false)
    }
  }
  
  // Get selected payment method details
  const selectedPaymentDetails = paymentMethods.find(p => p.id === paymentMethod)
  
  // Form field component for better reusability
  const FormField = ({ label, name, type = 'text', required = true, ...props }: { label: string; name: string; type?: string; required?: boolean; [key: string]: any }) => {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={name} className="text-sm font-medium text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </Label>
        {type === 'textarea' ? (
          <textarea
            id={name}
            name={name}
            required={required}
            className="flex w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-colors focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50 min-h-[100px]"
            value={formData[name as keyof typeof formData] as string}
            onChange={handleInputChange}
            {...props}
          />
        ) : (
          <Input
            id={name}
            name={name}
            type={type}
            required={required}
            className="w-full rounded-lg border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-colors focus:border-red-500 focus:ring-1 focus:ring-red-500"
            value={formData[name as keyof typeof formData] as string}
            onChange={handleInputChange}
            {...props}
          />
        )}
      </div>
    )
  }

  // Order confirmation screen
  if (orderPlaced) {
    return (
      <div className="container mx-auto px-4 py-12 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-white">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <Check className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center">Payment Complete!</h1>
            <p className="text-center text-white/80 mt-1">
              Your order has been placed successfully.
            </p>
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-6">
              <div>
                <p className="text-xs text-gray-500">Order Number</p>
                <p className="font-mono font-medium text-gray-900">{placedOrderId}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Estimated Delivery</p>
                <p className="font-medium text-gray-900">30-45 minutes</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">KSh {formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery Fee ({selectedZone.name})</span>
                  <span className="font-medium text-red-600">KSh {formatPrice(selectedZone.fee)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span className="text-lg text-red-600 font-bold">KSh {formatPrice(subtotal + selectedZone.fee)}</span>
                </div>
              </div>
              
              <div className="rounded-xl border border-gray-100 overflow-hidden mt-6">
                <div className="p-4 bg-gray-50 border-b border-gray-100">
                  <h3 className="font-medium text-gray-800">Delivery Details</h3>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-start">
                    <div className="bg-red-100 rounded-full p-1.5 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-red-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-800">{formData.fullName}</p>
                      <p className="text-sm text-gray-600">{formData.address}</p>
                      <p className="text-sm text-gray-600">{selectedZone.name}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="bg-red-100 rounded-full p-1.5 mt-0.5">
                      <Phone className="h-3.5 w-3.5 text-red-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-800">Client Number</p>
                      <p className="text-sm text-gray-600">{placedOrderPhone || (paymentMethod === "mpesa" ? paymentPhone : formData.phoneNumber)}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="bg-red-100 rounded-full p-1.5 mt-0.5">
                      <CreditCard className="h-3.5 w-3.5 text-red-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">
                        {paymentMethods.find(method => method.id === paymentMethod)?.name}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 space-y-3">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <Check className="h-6 w-6 text-green-600 mx-auto mb-2" />
                <p className="text-green-800 font-semibold text-lg">Payment Completed!</p>
                <p className="text-green-700 text-sm mt-1">Your order has been received and will be processed shortly.</p>
              </div>
              <Link href="/menu">
                <Button className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 rounded-xl font-medium shadow-sm">
                  Order More Food
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full border-gray-200 hover:bg-gray-50 text-gray-700">
                  Return Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Progress Steps */}
      <div className="mb-12">
        <div className="flex items-center justify-between relative">
          {[1, 2, 3].map((stepNum) => (
            <div key={stepNum} className="flex flex-col items-center z-10">
              <div 
                className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${step >= stepNum ? 'border-red-600 bg-white text-red-600' : 'border-gray-200 bg-gray-50 text-gray-400'} font-semibold transition-all duration-300`}
              >
                {stepNum}
              </div>
              <span className={`mt-3 text-sm font-medium ${step >= stepNum ? 'text-gray-900' : 'text-gray-400'} transition-colors`}>
                {stepNum === 1 ? 'Delivery' : stepNum === 2 ? 'Review' : 'Payment'}
              </span>
            </div>
          ))}
          <div className="absolute top-6 left-0 right-0 h-1 bg-gray-100 -z-10">
            <div 
              className="h-full bg-gradient-to-r from-red-500 to-red-600 transition-all duration-500 ease-in-out" 
              style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
            />
          </div>
        </div>
      </div>
      
      {/* Checkout Steps */}
      <div className="space-y-12">
        {step === 1 && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                  <Truck className="h-5 w-5 text-red-600" />
                </div>
                <h2 className="ml-3 text-xl font-semibold text-gray-900">Delivery Information</h2>
              </div>
              
              <form onSubmit={handleNextStep} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* Left Column - Form */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <FormField 
                      label="Full Name" 
                      name="fullName"
                      placeholder="John Doe"
                    />
                    
                    <FormField 
                      label="Phone Number" 
                      name="phoneNumber"
                      type="tel"
                      placeholder="07XXXXXXXX"
                    />
                    
                    <div className="md:col-span-2">
                      <FormField 
                        label="Delivery Address" 
                        name="address"
                        placeholder="House number, street, apartment (if any)"
                      />
                    </div>
                    
                    <div className="space-y-1.5 md:col-span-2">
                      <Label htmlFor="deliveryZone" className="text-sm font-medium text-gray-700">
                        Delivery Zone <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={selectedZone.id}
                        onValueChange={handleZoneChange}
                      >
                        <SelectTrigger id="deliveryZone" className="w-full">
                          <SelectValue placeholder="Select your delivery zone" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px]">
                          {deliveryZones.map((zone) => (
                            <SelectItem key={zone.id} value={zone.id}>
                              <div className="flex items-center justify-between w-full">
                                <span>{zone.name}</span>
                                <span className="text-gray-500 ml-4">KSh {formatPrice(zone.fee)}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedZone && (
                        <p className="text-xs text-gray-500 mt-1">
                          Delivery fee: <span className="font-medium text-red-600">KSh {formatPrice(selectedZone.fee)}</span>
                        </p>
                      )}
                    </div>
                    
                    <div className="md:col-span-2">
                      <FormField 
                        label="Delivery Instructions (Optional)" 
                        name="deliveryInstructions"
                        type="textarea"
                        required={false}
                        placeholder="Gate code, building color, landmarks, etc."
                      />
                    </div>
                  </div>
                </div>
                
                {/* Right Column - Order Summary */}
                <div className="lg:col-span-1 space-y-6">
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                        <ShoppingBag className="h-5 w-5 text-red-600" />
                      </div>
                      <h2 className="ml-3 text-xl font-semibold text-gray-900">Order Summary</h2>
                    </div>
                    
                    <div className="space-y-4">
                      {cart.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between border-b border-gray-100 pb-4">
                          <div className="flex items-center space-x-4 flex-1">
                            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-medium text-gray-900">{item.name}</h3>
                              <p className="text-sm text-gray-500">
                                {item.quantity} × KSh {formatPrice(item.price)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <p className="font-medium text-gray-900">
                              KSh {formatPrice(item.price * item.quantity)}
                            </p>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveItem(item.id, item.name)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                              title="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-6 space-y-3 border-t border-gray-100 pt-6">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Subtotal ({cart.itemCount} items)</span>
                        <span className="font-medium text-gray-900">KSh {formatPrice(subtotal)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Delivery Fee</span>
                        <span className="font-medium text-red-600">KSh {formatPrice(deliveryFee)}</span>
                      </div>
                      <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-gray-900">Total</span>
                        <span className="text-xl font-bold text-red-600">KSh {formatPrice(total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
              
              {/* Continue Button for Step 1 */}
              <div className="mt-6 flex justify-end border-t border-gray-100 pt-6">
                <Button 
                  type="button"
                  onClick={() => handleNextStep()}
                  className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 px-8 rounded-xl font-medium shadow-sm"
                >
                  Continue to Review
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {step === 2 && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                  <ShoppingBag className="h-5 w-5 text-red-600" />
                </div>
                <h2 className="ml-3 text-xl font-semibold text-gray-900">Order Summary</h2>
              </div>
              
              <div className="space-y-4">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">
                          {item.quantity} × KSh {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-medium text-gray-900">
                        KSh {formatPrice(item.price * item.quantity)}
                      </p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 space-y-3 border-t border-gray-100 pt-6">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Subtotal ({cart.itemCount} items)</span>
                  <span className="font-medium text-gray-900">KSh {formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-medium text-red-600">KSh {formatPrice(deliveryFee)}</span>
                </div>
                <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-xl font-bold text-red-600">KSh {formatPrice(total)}</span>
                </div>
              </div>
            </div>
            
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                  <MapPin className="h-5 w-5 text-red-600" />
                </div>
                <h2 className="ml-3 text-xl font-semibold text-gray-900">Delivery Information</h2>
              </div>
              
              <div className="space-y-4">
                <div className="rounded-xl bg-gray-50 p-4">
                  <div className="flex items-start">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-600">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <div className="ml-3">
                      <p className="font-medium text-gray-900">{formData.fullName}</p>
                      <p className="text-gray-600">{formData.phoneNumber}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-start">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-600">
                      <MapPin className="h-3.5 w-3.5" />
                    </div>
                    <div className="ml-3">
                      <p className="text-gray-900">{formData.address}</p>
                      <p className="text-gray-600">{selectedZone.name}</p>
                      {formData.deliveryInstructions && (
                        <div className="mt-2 rounded-lg bg-white p-3 text-sm text-gray-600">
                          <p className="font-medium text-gray-700">Delivery Instructions:</p>
                          <p>{formData.deliveryInstructions}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Button 
                onClick={handlePrevStep}
                variant="outline"
                className="flex-1 border-gray-200 hover:bg-gray-50 text-gray-600"
              >
                Back
              </Button>
              <Button 
                onClick={handleNextStep} 
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 rounded-xl font-medium shadow-sm"
              >
                Continue to Payment
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
        
        {step === 3 && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                  <CreditCard className="h-5 w-5 text-red-600" />
                </div>
                <h2 className="ml-3 text-xl font-semibold text-gray-900">Payment Method</h2>
              </div>
              
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                {paymentMethods.map((method) => (
                  <div 
                    key={method.id}
                    className={`flex items-center rounded-xl border p-4 cursor-pointer transition-all ${
                      paymentMethod === method.id 
                        ? `${method.bgColor} ${method.borderColor} shadow-sm` 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <RadioGroupItem value={method.id} id={method.id} className="sr-only" />
                    <Label 
                      htmlFor={method.id}
                      className="flex items-center flex-1 cursor-pointer"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${method.bgColor}`}>
                        {method.icon}
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-gray-900">{method.name}</p>
                        <p className="text-xs text-gray-500">{method.description}</p>
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              
              {/* Payment Phone Number Input for M-Pesa */}
              {paymentMethod === "mpesa" && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <Label htmlFor="paymentPhone" className="text-sm font-medium text-gray-700 mb-2 block">
                    M-Pesa Phone Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="paymentPhone"
                    type="tel"
                    placeholder="07XXXXXXXX"
                    value={paymentPhone}
                    onChange={(e) => setPaymentPhone(e.target.value)}
                    className="w-full rounded-lg border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-colors focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Enter the phone number registered with M-Pesa
                  </p>
                </div>
              )}
            </div>
            
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                  <ShoppingBag className="h-5 w-5 text-red-600" />
                </div>
                <h2 className="ml-3 text-xl font-semibold text-gray-900">Order Summary</h2>
              </div>
              
              <div className="space-y-4 mb-4">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-sm text-gray-900">{item.name}</h3>
                        <p className="text-xs text-gray-500">
                          {item.quantity} × KSh {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm text-gray-900">
                        KSh {formatPrice(item.price * item.quantity)}
                      </p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveItem(item.id, item.name)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 h-7 w-7 p-0"
                        title="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="space-y-3 border-t border-gray-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Subtotal ({cart.itemCount} items)</span>
                  <span className="font-medium text-gray-900">KSh {formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-medium text-red-600">KSh {formatPrice(deliveryFee)}</span>
                </div>
                <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-xl font-bold text-red-600">KSh {formatPrice(total)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
              <Lock className="h-3 w-3" />
              <span>Secure payment processing</span>
            </div>
            
            <div className="flex space-x-3">
              <Button 
                onClick={handlePrevStep}
                variant="outline"
                className="flex-1 border-gray-200 hover:bg-gray-50 text-gray-600"
              >
                Back
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 rounded-xl font-medium shadow-sm ${
                  isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {isSubmitting ? 'Processing...' : selectedPaymentDetails?.buttonText}
              </Button>
            </div>
          </div>
        )}
        
        {/* Security Badges - Desktop */}
        <div className="hidden md:flex items-center justify-center mt-6 gap-4">
          <div className="flex items-center text-xs text-gray-500">
            <Lock className="h-3 w-3 mr-1" />
            Secure Checkout
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <Shield className="h-3 w-3 mr-1" />
            100% Payment Protection
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <Truck className="h-3 w-3 mr-1" />
            Fast Delivery
          </div>
        </div>
      </div>
      
      <style jsx global>{`
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite;
        }
      `}</style>
    </div>
  )
} 