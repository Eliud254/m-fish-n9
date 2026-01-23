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
  
  // Form field component for better reusability
  const FormField = ({ label, name, type = 'text', required = true, ...props }: { label: string; name: string; type?: string; required?: boolean; [key: string]: any }) => (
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
                      <p className="text-sm text-gray-600">{formData.phoneNumber}</p>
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
                      <Label className="text-sm font-medium text-gray-700">
                        Delivery Zone <span className="text-red-500">*</span>
                      </Label>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {deliveryZones.map((zone) => (
                          <button
                            key={zone.id}
                            type="button"
                            onClick={() => handleZoneChange(zone.id)}
                            className={`flex items-center justify-between rounded-lg border p-4 text-left transition-all ${
                              selectedZone.id === zone.id
                                ? 'border-red-500 bg-red-50 ring-1 ring-red-500'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            <div>
                              <span className="block font-medium text-gray-900">{zone.name}</span>
                              <span className="mt-1 block text-sm text-gray-500">
                                KSh {formatPrice(zone.fee)} delivery
                              </span>
                            </div>
                            {selectedZone.id === zone.id && (
                              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white">
                                <Check className="h-3.5 w-3.5" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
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
                          <div className="flex items-center space-x-4">
                            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">{item.name}</h3>
                              <p className="text-sm text-gray-500">
                                {item.quantity} × KSh {formatPrice(item.price)}
                              </p>
                            </div>
                          </div>
                          <p className="font-medium text-gray-900">
                            KSh {formatPrice(item.price * item.quantity)}
                          </p>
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
                    <div className="flex items-center space-x-4">
                      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">
                          {item.quantity} × KSh {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                    <p className="font-medium text-gray-900">
                      KSh {formatPrice(item.price * item.quantity)}
                    </p>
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
            </div>
            
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                  <ShoppingBag className="h-5 w-5 text-red-600" />
                </div>
                <h2 className="ml-3 text-xl font-semibold text-gray-900">Order Summary</h2>
              </div>
              
              <div className="space-y-3">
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