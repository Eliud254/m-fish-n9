"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, CreditCard, Phone, MapPin, Check, ShoppingBag, Truck, ChevronRight, Lock, Shield, Clock, ChevronDown } from "lucide-react"
import { useCart } from "@/components/cart-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatPrice } from "@/lib/utils"

// Nairobi delivery zones
const deliveryZones = [
  { id: "nairobi-cbd", name: "Nairobi CBD", fee: 150 },
  { id: "westlands", name: "Westlands", fee: 200 },
  { id: "kilimani", name: "Kilimani", fee: 200 },
  { id: "karen", name: "Karen", fee: 300 },
  { id: "langata", name: "Langata", fee: 250 },
  { id: "south-b", name: "South B", fee: 200 },
  { id: "nairobi-west", name: "Nairobi West", fee: 200 },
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
  const { cart, clearCart } = useCart()
  const [selectedZone, setSelectedZone] = useState(deliveryZones[0])
  const [paymentMethod, setPaymentMethod] = useState("mpesa")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [step, setStep] = useState(1) // 1: Info, 2: Review, 3: Payment
  
  // Form state
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    address: "",
    deliveryInstructions: ""
  })
  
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
  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault()
    if (step === 1) {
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
    setIsSubmitting(true)
    
    // Simulate API call
    setTimeout(() => {
      // Order successful
      setIsSubmitting(false)
      setOrderPlaced(true)
      clearCart()
    }, 2000)
  }
  
  // Get selected payment method details
  const selectedPaymentDetails = paymentMethods.find(p => p.id === paymentMethod)
  
  // Order confirmation screen
  if (orderPlaced) {
    return (
      <div className="container mx-auto px-4 py-12 bg-gray-50 min-h-screen">
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-white">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <Check className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center">Order Confirmed!</h1>
            <p className="text-center text-white/80 mt-1">
              Thank you for your order.
            </p>
          </div>
          
          <div className="p-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-6">
              <div>
                <p className="text-xs text-gray-500">Order Number</p>
                <p className="font-mono font-medium text-gray-900">#{Math.floor(100000 + Math.random() * 900000)}</p>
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
                  <span className="font-medium text-red-600">KSh {formatPrice(deliveryFee)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span className="text-lg text-red-600 font-bold">KSh {formatPrice(total)}</span>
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
                      <p className="text-sm text-gray-600">{formData.phoneNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="bg-red-100 rounded-full p-1.5 mt-0.5">
                      <CreditCard className="h-3.5 w-3.5 text-red-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">{selectedPaymentDetails?.name}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 space-y-3">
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
    <div className="container mx-auto px-4 py-8 bg-gray-50 min-h-screen">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link 
            href="/menu" 
            className="inline-flex items-center px-4 py-2 bg-white shadow-sm rounded-full text-red-600 hover:bg-red-50 transition-colors border border-red-100"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Menu
          </Link>
          <h1 className="text-3xl font-bold mt-3 text-gray-900">Checkout</h1>
        </div>
        
        {/* Checkout Steps */}
        <div className="mb-8">
          <div className="flex items-center">
            <div 
              className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step === 1 ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md' : 
                step > 1 ? 'bg-gradient-to-r from-green-400 to-green-500 text-white shadow-md' : 'bg-white text-gray-400 border border-gray-200'
              }`}
            >
              {step > 1 ? <Check className="h-5 w-5" /> : "1"}
            </div>
            <div className={`flex-1 h-1 mx-2 rounded-full ${step > 1 ? 'bg-gradient-to-r from-green-400 to-green-500' : 'bg-gray-200'}`}></div>
            <div 
              className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step === 2 ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md' : 
                step > 2 ? 'bg-gradient-to-r from-green-400 to-green-500 text-white shadow-md' : 'bg-white text-gray-400 border border-gray-200'
              }`}
            >
              {step > 2 ? <Check className="h-5 w-5" /> : "2"}
            </div>
            <div className={`flex-1 h-1 mx-2 rounded-full ${step > 2 ? 'bg-gradient-to-r from-green-400 to-green-500' : 'bg-gray-200'}`}></div>
            <div 
              className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step === 3 ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md' : 'bg-white text-gray-400 border border-gray-200'
              }`}
            >
              3
            </div>
          </div>
          <div className="flex justify-between mt-2 text-xs font-medium">
            <span className={step === 1 ? 'text-red-600' : step > 1 ? 'text-green-500' : 'text-gray-500'}>Delivery</span>
            <span className={step === 2 ? 'text-red-600' : step > 2 ? 'text-green-500' : 'text-gray-500'}>Review</span>
            <span className={step === 3 ? 'text-red-600' : 'text-gray-500'}>Payment</span>
          </div>
        </div>
        
        {/* Step 1: Delivery Details */}
        {step === 1 && (
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <form onSubmit={handleNextStep} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName" className="text-gray-700 font-medium">Full Name</Label>
                  <Input 
                    id="fullName" 
                    name="fullName" 
                    placeholder="Your name" 
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="mt-1 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="phoneNumber" className="text-gray-700 font-medium">Phone Number</Label>
                  <Input 
                    id="phoneNumber" 
                    name="phoneNumber" 
                    placeholder="Your phone" 
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    className="mt-1 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
                    required
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="address" className="text-gray-700 font-medium">Delivery Address</Label>
                <Input 
                  id="address" 
                  name="address" 
                  placeholder="Your address" 
                  value={formData.address}
                  onChange={handleInputChange}
                  className="mt-1 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="deliveryZone" className="flex items-center justify-between text-gray-700 font-medium">
                  <span>Select Delivery Zone</span>
                  <span className="text-sm font-medium text-red-600">
                    +KSh {formatPrice(selectedZone.fee)}
                  </span>
                </Label>
                <Select 
                  value={selectedZone.id} 
                  onValueChange={handleZoneChange}
                >
                  <SelectTrigger className="w-full mt-1 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50">
                    <SelectValue placeholder="Select delivery zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryZones.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id}>
                        <div className="flex items-center justify-between w-full">
                          <span>{zone.name}</span>
                          <span className="text-sm text-gray-500">+KSh {formatPrice(zone.fee)}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1.5 flex items-center">
                  <Truck className="h-3 w-3 mr-1" />
                  Estimated delivery time: 30-45 minutes
                </p>
              </div>
              
              <div>
                <Label htmlFor="deliveryInstructions" className="text-gray-700 font-medium">Delivery Instructions (Optional)</Label>
                <Input 
                  id="deliveryInstructions" 
                  name="deliveryInstructions" 
                  placeholder="Any specific delivery instructions" 
                  value={formData.deliveryInstructions}
                  onChange={handleInputChange}
                  className="mt-1 border-gray-200 focus:border-red-300 focus:ring focus:ring-red-200 focus:ring-opacity-50"
                />
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mt-6">
                <h3 className="font-medium text-gray-700 mb-3">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-medium">KSh {formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <span className="text-gray-500">Delivery Fee</span>
                      <div className="ml-1 group relative">
                        <span className="cursor-help text-gray-400 text-xs rounded-full bg-gray-100 h-4 w-4 inline-flex items-center justify-center">?</span>
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 p-2 bg-gray-800 text-white text-xs rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity z-10">
                          Delivery fee varies based on your selected zone
                        </div>
                      </div>
                    </div>
                    <span className="font-medium text-red-600">+KSh {formatPrice(deliveryFee)}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-medium">
                    <span>Total</span>
                    <span className="text-lg text-red-600 font-bold">KSh {formatPrice(total)}</span>
                  </div>
                  <p className="text-xs text-gray-500 text-right mt-1">
                    All prices include VAT
                  </p>
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 rounded-xl font-medium shadow-sm"
              >
                Continue to Review
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </form>
          </div>
        )}
        
        {/* Step 2: Order Review */}
        {step === 2 && (
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-4 text-gray-800">Order Summary</h2>
                <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex items-center py-3 border-b border-gray-100 last:border-b-0">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-gray-100 relative">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                      <div className="ml-4 flex-1">
                        <h3 className="font-medium text-gray-800">{item.name}</h3>
                        <div className="flex items-center justify-between mt-1">
                          <div className="flex items-center">
                            <span className="inline-flex items-center justify-center bg-gray-100 rounded-full h-5 w-5 text-xs font-medium text-gray-700">{item.quantity}</span>
                            <span className="mx-2 text-gray-400">×</span>
                            <span className="text-gray-600">KSh {formatPrice(item.price)}</span>
                          </div>
                          <span className="font-medium text-gray-900">KSh {formatPrice(item.price * item.quantity)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-medium text-gray-700 mb-3">Delivery Details</h3>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <div className="bg-red-100 rounded-full p-1.5 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-red-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-800">{formData.fullName}</p>
                      <p className="text-sm text-gray-600">{formData.address}</p>
                      <p className="text-sm text-gray-600">{selectedZone.name}</p>
                      {formData.deliveryInstructions && (
                        <p className="text-xs text-gray-500 mt-1 italic">"{formData.deliveryInstructions}"</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start">
                    <div className="bg-red-100 rounded-full p-1.5 mt-0.5">
                      <Phone className="h-3.5 w-3.5 text-red-600" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-gray-600">{formData.phoneNumber}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">KSh {formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Fee ({selectedZone.name})</span>
                    <span className="font-medium text-red-600">KSh {formatPrice(deliveryFee)}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-medium">
                    <span>Total</span>
                    <span className="text-lg text-red-600 font-bold">KSh {formatPrice(total)}</span>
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
          </div>
        )}
        
        {/* Step 3: Payment */}
        {step === 3 && (
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-4 text-gray-800">Payment Method</h2>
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
                          <p className="font-medium text-gray-800">{method.name}</p>
                          <p className="text-xs text-gray-500">{method.description}</p>
                        </div>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">KSh {formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery Fee ({selectedZone.name})</span>
                    <span className="font-medium text-red-600">KSh {formatPrice(deliveryFee)}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-medium">
                    <span>Total</span>
                    <span className="text-lg text-red-600 font-bold">KSh {formatPrice(total)}</span>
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
                  {isSubmitting ? (
                    <>Processing...</>
                  ) : (
                    <>{selectedPaymentDetails?.buttonText}</>
                  )}
                </Button>
              </div>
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