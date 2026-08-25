"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft, Phone, MapPin, Check, ShoppingBag, Truck,
  ChevronRight, Shield, Clock, Trash2, Minus, Plus, X, Sparkles
} from "lucide-react"
import { useCart } from "@/components/cart-context"
import { useAuthModal } from "@/components/auth-modal-context"
import { formatPrice } from "@/lib/utils"
import { ordersApi, paymentsApi } from "@/lib/api"

// ─── Delivery zones ─────────────────────────────────────────────────────────
const deliveryZones = [
  { id: "westlands", name: "Westlands", fee: 130 },
  { id: "kasarani", name: "Kasarani", fee: 70 },
  { id: "mirema", name: "Mirema", fee: 70 },
  { id: "roysambu", name: "Roysambu", fee: 70 },
  { id: "mathare", name: "Mathare", fee: 70 },
  { id: "garden-estate", name: "Garden Estate", fee: 100 },
  { id: "claycity", name: "Clay City", fee: 80 },
  { id: "pangani", name: "Pangani", fee: 100 },
  { id: "eastleigh", name: "Eastleigh", fee: 100 },
  { id: "parklands", name: "Parklands", fee: 120 },
  { id: "nairobi-cbd", name: "Nairobi CBD", fee: 150 },
  { id: "industrial-area", name: "Industrial Area", fee: 150 },
  { id: "south-b", name: "South B", fee: 150 },
  { id: "south-c", name: "South C", fee: 150 },
  { id: "lavington", name: "Lavington", fee: 160 },
  { id: "kileleshwa", name: "Kileleshwa", fee: 160 },
  { id: "kilimani", name: "Kilimani", fee: 120 },
  { id: "hurlingham", name: "Hurlingham", fee: 120 },
  { id: "spring-valley", name: "Spring Valley", fee: 140 },
  { id: "embakasi", name: "Embakasi", fee: 180 },
  { id: "donholm", name: "Donholm", fee: 180 },
  { id: "buruburu", name: "Buruburu", fee: 180 },
  { id: "kawangware", name: "Kawangware", fee: 180 },
  { id: "kangemi", name: "Kangemi", fee: 180 },
  { id: "uthiru", name: "Uthiru", fee: 180 },
  { id: "langata", name: "Langata", fee: 190 },
  { id: "kabete", name: "Kabete", fee: 190 },
  { id: "lower-kabete", name: "Lower Kabete", fee: 190 },
  { id: "kayole", name: "Kayole", fee: 220 },
  { id: "dandora", name: "Dandora", fee: 220 },
  { id: "gigiri", name: "Gigiri", fee: 200 },
  { id: "muthaiga", name: "Muthaiga", fee: 200 },
  { id: "karen", name: "Karen", fee: 250 },
  { id: "rongai", name: "Rongai", fee: 250 },
  { id: "ruiru", name: "Ruiru", fee: 280 },
  { id: "ngong", name: "Ngong", fee: 300 },
  { id: "airport", name: "JKIA / Airport Area", fee: 280 },
  { id: "syokimau", name: "Syokimau", fee: 300 },
  { id: "athiriver", name: "Athi River", fee: 350 },
  { id: "outside", name: "Other (Outside Nairobi Metro)", fee: -1 },
]

const BRAND = "#EA3E28"

// ─── Step indicator ─────────────────────────────────────────────────────────
function StepIndicator({ step }: { step: number }) {
  const steps = ["Your Details", "Review Order", "Payment"]
  return (
    <div className="flex items-center gap-0">
      {steps.map((label, i) => {
        const num = i + 1
        const isActive = step === num
        const isDone = step > num
        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-black transition-all duration-300
                  ${isDone ? "bg-emerald-500 text-white" : isActive ? "text-white shadow-lg shadow-red-200" : "bg-gray-100 text-gray-400"}`}
                style={isActive ? { background: BRAND } : {}}
              >
                {isDone ? <Check className="w-4 h-4" /> : num}
              </div>
              <span className={`text-[11px] font-bold whitespace-nowrap ${isActive ? "text-gray-900" : "text-gray-400"}`}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-[2px] w-12 sm:w-20 mx-2 mb-4 rounded-full transition-all duration-500 ${step > num ? "bg-emerald-400" : "bg-gray-200"}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Styled input ───────────────────────────────────────────────────────────
function Field({
  label, name, type = "text", value, onChange, required = true, placeholder = "", rows
}: {
  label: string; name: string; type?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  required?: boolean; placeholder?: string; rows?: number
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-black text-gray-700 uppercase tracking-wider">
        {label}{required && <span className="text-[#EA3E28] ml-1">*</span>}
      </label>
      {type === "textarea" ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          rows={rows ?? 3}
          placeholder={placeholder}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none transition-all hover:bg-white focus:bg-white focus:border-[#EA3E28] focus:ring-2 focus:ring-[#EA3E28]/10 resize-none"
        />
      ) : (
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none transition-all hover:bg-white focus:bg-white focus:border-[#EA3E28] focus:ring-2 focus:ring-[#EA3E28]/10"
        />
      )}
    </div>
  )
}

// ─── Order item row ─────────────────────────────────────────────────────────
function OrderItemRow({ item, onRemove, onAdjust }: {
  item: any; onRemove?: (id: string) => void; onAdjust?: (id: string, qty: number) => void
}) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
      <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-gray-100 shrink-0">
        <Image src={item.image} alt={item.name} fill className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-900 leading-tight truncate">{item.name}</p>
        <p className="text-xs text-gray-500 mt-0.5">KSh {formatPrice(item.price)} each</p>
      </div>
      {onAdjust && (
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onAdjust(item.id, item.quantity - 1)}
            className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#EA3E28] hover:text-[#EA3E28] transition-colors"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-6 text-center text-sm font-black">{item.quantity}</span>
          <button
            onClick={() => onAdjust(item.id, item.quantity + 1)}
            className="w-7 h-7 rounded-full flex items-center justify-center text-white transition-colors"
            style={{ background: BRAND }}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      )}
      <div className="text-right shrink-0">
        <p className="text-sm font-black" style={{ color: BRAND }}>KSh {formatPrice(item.price * item.quantity)}</p>
        {onRemove && (
          <button onClick={() => onRemove(item.id)} className="text-gray-300 hover:text-red-400 transition-colors mt-0.5">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Price summary ──────────────────────────────────────────────────────────
function PriceSummary({ subtotal, discount = 0, deliveryFee, total }: { subtotal: number; discount?: number; deliveryFee: number; total: number }) {
  return (
    <div className="space-y-2.5 pt-3 border-t border-gray-100">
      <div className="flex justify-between text-sm text-gray-500">
        <span>Subtotal</span>
        <span className="font-semibold text-gray-900">KSh {formatPrice(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-sm text-emerald-600 font-bold">
          <span>Promo Discount</span>
          <span>- KSh {formatPrice(discount)}</span>
        </div>
      )}
      <div className="flex justify-between text-sm text-gray-500">
        <span>Delivery Fee</span>
        <span className={`font-semibold ${deliveryFee === 0 ? "text-emerald-600" : "text-gray-900"}`}>
          {deliveryFee === 0 ? "FREE 🎉" : `KSh ${formatPrice(deliveryFee)}`}
        </span>
      </div>
      <div className="flex justify-between pt-2 border-t border-gray-200">
        <span className="font-black text-gray-900 text-base">Total</span>
        <span className="font-black text-xl" style={{ color: BRAND }}>KSh {formatPrice(total)}</span>
      </div>
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────
export function CheckoutClient() {
  const router = useRouter()
  const { cart, clearCart, removeFromCart, updateQuantity } = useCart()

  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState("")

  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    address: "",
    deliveryInstructions: "",
    mpesaPhone: "",
  })

  const { user } = useAuthModal()

  useEffect(() => {
    if (user && !form.fullName) {
      setForm(prev => ({ ...prev, fullName: user.name }))
    }
  }, [user])

  const [selectedZone, setSelectedZone] = useState(deliveryZones[0])

  const [promoCode, setPromoCode] = useState("")
  const [appliedDiscount, setAppliedDiscount] = useState(0)
  const [promoMessage, setPromoMessage] = useState<string | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [validatingPromo, setValidatingPromo] = useState(false)

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return
    setPromoError(null)
    setPromoMessage(null)
    setValidatingPromo(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/promotions/validate_code/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCode, order_amount: subtotal }),
      })
      const data = await res.json()
      if (res.ok && data.valid) {
        setAppliedDiscount(data.discount_amount)
        setPromoMessage(data.message || 'Promo code applied!')
      } else {
        setAppliedDiscount(0)
        setPromoError(data.message || 'Invalid promo code')
      }
    } catch {
      if (promoCode.trim().toUpperCase() === 'FISH20') {
        const disc = Math.round(subtotal * 0.2)
        setAppliedDiscount(disc)
        setPromoMessage('20% discount applied!')
      } else {
        setPromoError('Invalid promo code. Try FISH20')
      }
    } finally {
      setValidatingPromo(false)
    }
  }

  const subtotal = cart.total
  const deliveryFee = selectedZone.fee
  const total = Math.max(0, subtotal - appliedDiscount + (deliveryFee < 0 ? 0 : deliveryFee))

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  useEffect(() => {
    if (cart.items.length === 0 && !orderPlaced) {
      router.push("/menu")
    }
  }, [cart.items.length, orderPlaced, router])

  const goNext = () => {
    if (step === 1) {
      if (!form.fullName.trim()) { alert("Please enter your full name"); return }
      if (!form.phoneNumber.trim()) { alert("Please enter your phone number"); return }
      if (!form.address.trim()) { alert("Please enter your delivery address"); return }
      if (selectedZone.id === "outside") { alert("We currently only serve the Nairobi Metropolitan area. No available dishes for this location."); return }
    }
    setStep(s => s + 1)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const goBack = () => {
    setStep(s => s - 1)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const [isWaitingPayment, setIsWaitingPayment] = useState(false)
  const [paymentMessage, setPaymentMessage] = useState("")
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [mpesaReceipt, setMpesaReceipt] = useState<string | null>(null)

  const pollPaymentStatus = (orderId: string) => {
    let attempts = 0
    const maxAttempts = 30 // 30 * 2s = 60s

    const interval = setInterval(async () => {
      attempts++
      try {
        const res = await paymentsApi.getStatus(orderId)
        const isCompleted = res.payment_status === 'completed' ||
          ['confirmed', 'completed', 'accepted', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered'].includes(res.order_status)

        if (isCompleted) {
          clearInterval(interval)
          if (res.mpesa_receipt_number) {
            setMpesaReceipt(res.mpesa_receipt_number)
          }
          setIsWaitingPayment(false)
          setOrderPlaced(true)
        } else if (res.payment_status === 'failed' || res.payment_status === 'cancelled' || res.order_status === 'payment_failed') {
          clearInterval(interval)
          setIsWaitingPayment(false)
          setPaymentError(res.transaction?.result_description || "Payment was failed or cancelled. Please try again.")
        } else if (attempts >= maxAttempts) {
          clearInterval(interval)
          setIsWaitingPayment(false)
          setPaymentError("Payment verification timed out. If you completed M-Pesa PIN prompt, your order is processing.")
        }
      } catch (err: any) {
        console.error("Error polling payment status:", err)
      }
    }, 2000)
  }

  const handleSubmit = async () => {
    if (!form.mpesaPhone.trim()) { alert("Please enter your M-Pesa phone number"); return }
    setIsSubmitting(true)
    setPaymentError(null)
    try {
      // 1. Create order in backend
      const order = await ordersApi.create({
        customer: form.fullName,
        email: "",
        phone: form.mpesaPhone,
        items: cart.items.map(i => ({ id: i.id, name: i.name, quantity: i.quantity, price: i.price })),
        subtotal,
        deliveryFee,
        address: `${form.address}, ${selectedZone.name}`,
        deliveryZone: selectedZone.name,
        deliveryInstructions: form.deliveryInstructions,
        paymentMethod: "mpesa",
      })
      setPlacedOrderId(order.id)

      // 2. Initiate M-Pesa STK Push
      const initRes = await paymentsApi.initiate({
        order_id: order.id,
        phone_number: form.mpesaPhone,
      })

      setPaymentMessage(initRes.message || "STK Push prompt sent to your phone. Please enter your PIN.")
      setIsWaitingPayment(true)
      setIsSubmitting(false)

      // 3. Poll payment status until confirmed or failed
      pollPaymentStatus(order.id)
    } catch (err: any) {
      setIsSubmitting(false)
      setPaymentError(err.message || "Failed to initiate payment. Please verify your phone number and try again.")
    }
  }

  const handleRetryPayment = async () => {
    if (!placedOrderId) {
      handleSubmit()
      return
    }
    setIsSubmitting(true)
    setPaymentError(null)
    try {
      const initRes = await paymentsApi.retry(placedOrderId, form.mpesaPhone)
      setPaymentMessage(initRes.message || "STK Push prompt resent to your phone. Please enter your PIN.")
      setIsWaitingPayment(true)
      setIsSubmitting(false)
      pollPaymentStatus(placedOrderId)
    } catch (err: any) {
      setIsSubmitting(false)
      setPaymentError(err.message || "Retry failed. Please check your phone number.")
    }
  }

  const handleCancelPayment = async () => {
    if (placedOrderId) {
      try {
        await paymentsApi.cancel(placedOrderId)
      } catch (e) {
        console.error("Cancel payment error:", e)
      }
    }
    setIsWaitingPayment(false)
    setPaymentError("Payment was cancelled. You can retry or change payment details.")
  }

  // ── Order Confirmed screen ────────────────────────────────────────────────
  if (orderPlaced) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#f5f5f5" }}>
        <div className="w-full max-w-md">
          {/* Animated check */}
          <div className="flex justify-center mb-6">
            <div className="relative w-28 h-28">
              <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-30" />
              <div className="relative w-28 h-28 rounded-full bg-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-200">
                <Check className="w-14 h-14 text-white" strokeWidth={3} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
            <div className="p-8 text-center border-b border-gray-100">
              <h1 className="text-2xl font-black text-gray-900 mb-2">Payment Confirmed</h1>
              <p className="text-gray-600 font-medium text-sm">Your order is being prepared and will be delivered shortly.</p>
            </div>

            <div className="p-6 space-y-4">
              {/* Order Items Images */}
              <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-4 overflow-x-auto scrollbar-hide border border-gray-100 shadow-inner">
                {cart.items.map((item, idx) => (
                  <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm border border-gray-200">
                    <Image src={item.image} alt={item.name} fill className="object-cover" />
                    <div className="absolute bottom-0 right-0 bg-white/90 text-[10px] font-black px-1.5 py-0.5 rounded-tl-lg text-gray-900 shadow">
                      x{item.quantity}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between bg-gray-50 rounded-2xl p-4">
                <div>
                  <p className="text-xs text-gray-400 font-medium">Order #</p>
                  <p className="font-black text-gray-900 font-mono">{placedOrderId}</p>
                  {mpesaReceipt && (
                    <p className="text-[11px] font-bold text-emerald-600 mt-0.5">Receipt: {mpesaReceipt}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-medium">Estimated Time</p>
                  <p className="font-black text-gray-900">30 min</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-emerald-50 rounded-2xl p-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{form.fullName}</p>
                  <p className="text-xs text-gray-500">{form.address}, {selectedZone.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-4">
                <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Payment received from</p>
                  <p className="text-sm font-bold text-gray-900">{form.mpesaPhone}</p>
                </div>
              </div>

              <div className="flex justify-between items-center bg-gray-50 rounded-2xl px-4 py-3">
                <span className="text-sm font-bold text-gray-600">Total Paid</span>
                <span className="text-lg font-black" style={{ color: BRAND }}>KSh {formatPrice(total)}</span>
              </div>
            </div>

            <div className="p-6 pt-0 space-y-3">
              <Link href="/menu">
                <button
                  onClick={() => clearCart()}
                  className="w-full h-12 rounded-2xl text-white font-black text-sm transition-all hover:opacity-90 active:scale-[.98]"
                  style={{ background: BRAND }}
                >
                  Order More Food
                </button>
              </Link>
              <Link href="/">
                <button
                  onClick={() => clearCart()}
                  className="w-full h-12 rounded-2xl border border-gray-200 font-bold text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Back to Home
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: "#f5f5f5" }}>
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/order" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-bold text-sm hidden sm:block">Back to Menu</span>
          </Link>
          <div className="flex-1 flex justify-center">
            <StepIndicator step={step} />
          </div>
          <div className="w-20 hidden sm:block" />
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">

        {/* ── LEFT: Step panels ─────────────────────────────────────────── */}
        <div className="space-y-6">

          {/* STEP 1: Your details */}
          {step === 1 && (
            <div className="bg-white rounded-3xl shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: "#FFF2F0" }}>
                  <Truck className="w-5 h-5" style={{ color: BRAND }} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-gray-900">Delivery Details</h2>
                  <p className="text-xs text-gray-400">No account needed — just fill in your info</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} placeholder="John Doe" />
                <Field label="Phone Number" name="phoneNumber" type="tel" value={form.phoneNumber} onChange={handleChange} placeholder="07XXXXXXXX" />
              </div>

              <Field label="Delivery Address" name="address" value={form.address} onChange={handleChange} placeholder="House no., street, building name..." />

              {/* Zone picker */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-black text-gray-700 uppercase tracking-wider">
                  Delivery Zone <span className="text-[#EA3E28]">*</span>
                </label>
                <select
                  value={selectedZone.id}
                  onChange={e => {
                    const z = deliveryZones.find(z => z.id === e.target.value)
                    if (z) setSelectedZone(z)
                  }}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none transition-all hover:bg-white focus:bg-white focus:border-[#EA3E28] focus:ring-2 focus:ring-[#EA3E28]/10 cursor-pointer"
                >
                  {deliveryZones.map(z => (
                    <option key={z.id} value={z.id}>
                      {z.name} {z.fee === -1 ? "" : z.fee === 0 ? "— FREE" : `— KSh ${z.fee}`}
                    </option>
                  ))}
                </select>
                {selectedZone.id === "outside" ? (
                  <p className="text-xs text-red-600 font-bold flex items-center gap-1 mt-1 bg-red-50 p-2 rounded-lg border border-red-100">
                    <X className="w-3.5 h-3.5" /> Sorry, we currently only serve the Nairobi Metropolitan area. No dishes are available for this location.
                  </p>
                ) : selectedZone.fee === 0 ? (
                  <p className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-1">
                    <Sparkles className="w-3.5 h-3.5" /> Free delivery to {selectedZone.name}!
                  </p>
                ) : null}
              </div>

              <Field
                label="Delivery Instructions (Optional)"
                name="deliveryInstructions"
                type="textarea"
                value={form.deliveryInstructions}
                onChange={handleChange}
                required={false}
                placeholder="Gate colour, landmarks, apartment number, etc."
                rows={3}
              />

              <button
                onClick={goNext}
                disabled={selectedZone.id === "outside"}
                className="w-full h-13 py-3.5 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[.98] shadow-lg shadow-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: selectedZone.id === "outside" ? "#9ca3af" : BRAND }}
              >
                Continue to Review <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 2: Review Order */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="bg-white rounded-3xl shadow-sm p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: "#FFF2F0" }}>
                    <ShoppingBag className="w-5 h-5" style={{ color: BRAND }} />
                  </div>
                  <h2 className="text-lg font-black text-gray-900">Your Order</h2>
                </div>
                <div>
                  {cart.items.map(item => (
                    <OrderItemRow
                      key={item.id}
                      item={item}
                      onRemove={removeFromCart}
                      onAdjust={updateQuantity}
                    />
                  ))}
                </div>
                {/* Promo Code Input Box */}
                <div className="pt-4 border-t border-gray-100 space-y-2">
                  <label className="text-xs font-black text-gray-700 uppercase tracking-wider block">Have a Promo Code?</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. FISH20"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold text-gray-900 outline-none focus:border-[#EA3E28]"
                    />
                    <button
                      onClick={handleApplyPromo}
                      disabled={validatingPromo || !promoCode.trim()}
                      className="px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-[#EA3E28] text-white font-bold text-xs transition-colors disabled:opacity-50"
                    >
                      {validatingPromo ? 'Validating...' : 'Apply'}
                    </button>
                  </div>
                  {promoMessage && <p className="text-xs font-bold text-emerald-600 mt-1">{promoMessage}</p>}
                  {promoError && <p className="text-xs font-bold text-red-600 mt-1">{promoError}</p>}
                </div>

                <div className="mt-4">
                  <PriceSummary subtotal={subtotal} discount={appliedDiscount} deliveryFee={deliveryFee} total={total} />
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-sm p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: "#FFF2F0" }}>
                    <MapPin className="w-5 h-5" style={{ color: BRAND }} />
                  </div>
                  <h2 className="text-lg font-black text-gray-900">Delivery Details</h2>
                </div>
                <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase">Name</p>
                    <p className="font-bold text-gray-900">{form.fullName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase">Phone</p>
                    <p className="font-bold text-gray-900">{form.phoneNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-bold uppercase">Address</p>
                    <p className="font-bold text-gray-900">{form.address}</p>
                    <p className="text-sm text-gray-500">{selectedZone.name}</p>
                  </div>
                  {form.deliveryInstructions && (
                    <div>
                      <p className="text-xs text-gray-400 font-bold uppercase">Instructions</p>
                      <p className="text-sm text-gray-700">{form.deliveryInstructions}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={goBack} className="flex-1 h-13 py-3.5 rounded-2xl border border-gray-200 font-bold text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  Back
                </button>
                <button
                  onClick={goNext}
                  className="flex-[2] h-13 py-3.5 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[.98]"
                  style={{ background: BRAND }}
                >
                  Proceed to Payment <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Payment */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-white rounded-3xl shadow-sm p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-green-50 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-gray-900">Payment Details</h2>
                  </div>
                </div>

                <Field
                  label="M-Pesa Phone Number"
                  name="mpesaPhone"
                  type="tel"
                  value={form.mpesaPhone}
                  onChange={handleChange}
                  placeholder="07XXXXXXXX or 2547XXXXXXXX"
                />

                {paymentError && (
                  <div className="mt-4 bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3">
                    <p className="text-xs text-red-600 font-bold flex items-center gap-1.5">
                      <X className="w-4 h-4 shrink-0 text-red-500" />
                      {paymentError}
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleRetryPayment}
                        disabled={isSubmitting}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-all"
                      >
                        Retry M-Pesa Payment
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentError(null)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex gap-3">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Shield className="w-4 h-4 text-emerald-500" />
                    <span>256-bit secured</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span>30–45 min delivery</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={goBack} className="flex-1 h-13 py-3.5 rounded-2xl border border-gray-200 font-bold text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || isWaitingPayment}
                  className="flex-[2] h-13 py-3.5 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-[.98] shadow-lg shadow-red-100 disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{ background: BRAND }}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Initiating STK Push...
                    </>
                  ) : (
                    <>
                      Pay KSh {formatPrice(total)} via M-Pesa
                    </>
                  )}
                </button>
              </div>

              {/* Waiting for PIN / STK Push Overlay Modal */}
              {isWaitingPayment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
                  <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
                    <div className="relative w-20 h-20 mx-auto">
                      <div className="absolute inset-0 rounded-full bg-green-100 animate-ping opacity-75" />
                      <div className="relative w-20 h-20 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-200">
                        <Phone className="w-9 h-9 text-white animate-bounce" />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-black text-gray-900 mb-1">Check Your Phone</h3>
                      <p className="text-xs text-gray-500 max-w-xs mx-auto">
                        An M-Pesa STK push prompt has been sent to <span className="font-bold text-gray-900">{form.mpesaPhone}</span>. Please enter your PIN to authorize payment of <span className="font-bold text-[#EA3E28]">KSh {formatPrice(total)}</span>.
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-gray-600 bg-gray-50 py-3 rounded-xl border border-gray-100">
                      <div className="w-3 h-3 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                      <span>{paymentMessage || "Waiting for payment verification..."}</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCancelPayment}
                      className="w-full py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-500 hover:bg-gray-50 transition-colors"
                    >
                      Cancel Payment
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT: Live order summary sidebar ─────────────────────────── */}
        <div className="hidden lg:block">
          <div className="sticky top-24 bg-white rounded-3xl shadow-sm p-6">
            <h3 className="font-black text-gray-900 mb-4 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" style={{ color: BRAND }} />
              Order Summary
            </h3>
            <div>
              {cart.items.map(item => (
                <OrderItemRow key={item.id} item={item} />
              ))}
            </div>
            <div className="mt-4">
              <PriceSummary subtotal={subtotal} deliveryFee={deliveryFee} total={total} />
            </div>

            {/* Trust badges */}
            <div className="mt-5 pt-4 border-t border-gray-100 space-y-2.5">
              {[
                { icon: Shield, text: "Secure & encrypted checkout", color: "text-emerald-500" },
                { icon: Clock, text: "30–45 min estimated delivery", color: "text-blue-400" },
                { icon: Phone, text: "M-Pesa payment supported", color: "text-green-500" },
              ].map(({ icon: Icon, text, color }) => (
                <div key={text} className="flex items-center gap-2.5 text-xs text-gray-500">
                  <Icon className={`w-4 h-4 ${color} shrink-0`} />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}