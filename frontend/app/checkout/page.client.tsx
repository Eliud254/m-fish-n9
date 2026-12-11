"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  Phone,
  MapPin,
  Check,
  ShoppingBag,
  ChevronRight,
  Trash2,
  Minus,
  Plus,
  X,
  AlertCircle,
} from "lucide-react"
import { useCart } from "@/components/cart-context"
import { useAuthModal } from "@/components/auth-modal-context"
import { formatPrice } from "@/lib/utils"
import { ordersApi, paymentsApi } from "@/lib/api"

const DELIVERY_OPTIONS = [
  { id: "standard", label: "Standard thermal delivery", eta: "30–45 mins", fee: 100 },
  { id: "express", label: "Priority direct dispatch", eta: "20–30 mins", fee: 180 },
]

const inputCls =
  "w-full h-11 px-3.5 rounded-lg bg-white border border-gray-300 text-sm text-gray-950 placeholder:text-gray-400 focus:border-gray-950 focus:outline-none transition-colors"
const labelCls = "block text-sm font-medium text-gray-800 mb-1.5"

function StepIndicator({ step }: { step: number }) {
  const steps = ["Details", "Review", "Payment"]
  return (
    <div className="flex items-center gap-2 sm:gap-4">
      {steps.map((label, i) => {
        const num = i + 1
        const isActive = step === num
        const isDone = step > num
        return (
          <div key={label} className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDone
                    ? "bg-gray-950 text-white"
                    : isActive
                    ? "bg-[#EA3E28] text-white"
                    : "bg-stone-200 text-gray-500"
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : num}
              </span>
              <span
                className={`text-xs font-semibold ${
                  isActive || isDone ? "text-gray-950" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && <div className="w-6 sm:w-10 h-px bg-stone-300" />}
          </div>
        )
      })}
    </div>
  )
}

function OrderItemRow({
  item,
  onRemove,
  onAdjust,
}: {
  item: any
  onRemove?: (id: string) => void
  onAdjust?: (id: string, qty: number) => void
}) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-stone-200/80 last:border-0">
      <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
        <Image src={item.image} alt={item.name} fill className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-950 leading-tight truncate">{item.name}</p>
        <p className="text-xs text-gray-500 mt-0.5 tabular-nums">
          KSh {formatPrice(item.price)} each
        </p>
      </div>
      {onAdjust && (
        <div className="flex items-center border border-stone-300 rounded-lg h-8 bg-[#FCF9F2] shrink-0">
          <button
            type="button"
            onClick={() => onAdjust(item.id, item.quantity - 1)}
            className="px-2 h-full hover:bg-stone-200/70 transition-colors"
            aria-label="Decrease quantity"
          >
            <Minus className="w-3 h-3 text-gray-800" />
          </button>
          <span className="w-6 text-center text-xs font-bold tabular-nums">{item.quantity}</span>
          <button
            type="button"
            onClick={() => onAdjust(item.id, item.quantity + 1)}
            className="px-2 h-full hover:bg-stone-200/70 transition-colors"
            aria-label="Increase quantity"
          >
            <Plus className="w-3 h-3 text-gray-800" />
          </button>
        </div>
      )}
      <div className="text-right shrink-0">
        <p className="text-sm font-bold text-gray-950 tabular-nums">
          KSh {formatPrice(item.price * item.quantity)}
        </p>
        {onRemove && (
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.name}`}
            className="text-gray-400 hover:text-[#EA3E28] transition-colors mt-0.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}

function PriceSummary({
  subtotal,
  discount = 0,
  deliveryFee,
  total,
}: {
  subtotal: number
  discount?: number
  deliveryFee: number
  total: number
}) {
  return (
    <div className="space-y-2 pt-3 border-t border-stone-200 text-sm">
      <div className="flex justify-between text-gray-600">
        <span>Subtotal</span>
        <span className="font-semibold text-gray-950 tabular-nums">KSh {formatPrice(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-emerald-700 font-semibold">
          <span>Promo discount</span>
          <span className="tabular-nums">- KSh {formatPrice(discount)}</span>
        </div>
      )}
      <div className="flex justify-between text-gray-600">
        <span>Delivery fee</span>
        <span className="font-semibold text-gray-950 tabular-nums">
          {deliveryFee === 0 ? "Free" : `KSh ${formatPrice(deliveryFee)}`}
        </span>
      </div>
      <div className="flex justify-between pt-2 border-t border-stone-200 text-base font-bold text-gray-950">
        <span>Total</span>
        <span className="text-[#EA3E28] tabular-nums">KSh {formatPrice(total)}</span>
      </div>
    </div>
  )
}

export function CheckoutClient() {
  const router = useRouter()
  const { cart, clearCart, removeFromCart, updateQuantity } = useCart()
  const { user } = useAuthModal()

  const [step, setStep] = useState(1)
  const [stepError, setStepError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState("")

  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    address: "",
    cityArea: "",
    deliveryInstructions: "",
    mpesaPhone: "",
  })

  const [deliveryOption, setDeliveryOption] = useState(DELIVERY_OPTIONS[0])
  const [promoCode, setPromoCode] = useState("")
  const [appliedDiscount, setAppliedDiscount] = useState(0)
  const [promoMessage, setPromoMessage] = useState<string | null>(null)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [validatingPromo, setValidatingPromo] = useState(false)

  const [isWaitingPayment, setIsWaitingPayment] = useState(false)
  const [paymentMessage, setPaymentMessage] = useState("")
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [mpesaReceipt, setMpesaReceipt] = useState<string | null>(null)

  useEffect(() => {
    const savedAddress = localStorage.getItem("mfish-delivery-address")
    const userPhone = (user as { phone?: string } | null)?.phone
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user?.name || "",
      phoneNumber: prev.phoneNumber || userPhone || "",
      mpesaPhone: prev.mpesaPhone || userPhone || "",
      address: prev.address || savedAddress || "",
    }))
  }, [user])

  useEffect(() => {
    if (cart.items.length === 0 && !orderPlaced) {
      router.push("/menu")
    }
  }, [cart.items.length, orderPlaced, router])

  const subtotal = cart.total
  const deliveryFee =
    deliveryOption.id === "standard" && subtotal >= 2000 ? 0 : deliveryOption.fee
  const total = Math.max(0, subtotal - appliedDiscount + deliveryFee)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return
    setPromoError(null)
    setPromoMessage(null)
    setValidatingPromo(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/promotions/validate_code/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: promoCode, order_amount: subtotal }),
        }
      )
      const data = await res.json()
      if (res.ok && data.valid) {
        setAppliedDiscount(data.discount_amount)
        setPromoMessage(data.message || "Promo code applied.")
      } else {
        setAppliedDiscount(0)
        setPromoError(data.message || "Invalid promo code.")
      }
    } catch {
      if (promoCode.trim().toUpperCase() === "FISH20") {
        setAppliedDiscount(Math.round(subtotal * 0.2))
        setPromoMessage("20% discount applied.")
      } else {
        setPromoError("Invalid promo code. Try FISH20.")
      }
    } finally {
      setValidatingPromo(false)
    }
  }

  const goNext = () => {
    setStepError(null)
    if (step === 1) {
      if (!form.fullName.trim() || !form.phoneNumber.trim() || !form.address.trim()) {
        setStepError("Please fill in your name, phone number, and delivery address.")
        return
      }
      localStorage.setItem("mfish-delivery-address", form.address.trim())
    }
    setStep((s) => s + 1)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const goBack = () => {
    setStepError(null)
    setStep((s) => s - 1)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const pollPaymentStatus = (orderId: string) => {
    let attempts = 0
    const maxAttempts = 30

    const interval = setInterval(async () => {
      attempts++
      try {
        const res = await paymentsApi.getStatus(orderId)
        if (
          res.payment_status === "completed" ||
          res.order_status === "confirmed" ||
          res.order_status === "completed"
        ) {
          clearInterval(interval)
          if (res.mpesa_receipt_number) {
            setMpesaReceipt(res.mpesa_receipt_number)
          }
          setIsWaitingPayment(false)
          setOrderPlaced(true)
        } else if (
          res.payment_status === "failed" ||
          res.payment_status === "cancelled" ||
          res.order_status === "payment_failed"
        ) {
          clearInterval(interval)
          setIsWaitingPayment(false)
          setPaymentError(
            res.transaction?.result_description || "Payment was cancelled or failed. Please try again."
          )
        } else if (attempts >= maxAttempts) {
          clearInterval(interval)
          setIsWaitingPayment(false)
          setPaymentError(
            "Payment verification timed out. If you completed the PIN prompt, your order is processing."
          )
        }
      } catch {
        // retry on next interval
      }
    }, 2000)
  }

  const handleSubmit = async () => {
    if (!form.mpesaPhone.trim()) {
      setPaymentError("Please enter your mobile money phone number.")
      return
    }
    setIsSubmitting(true)
    setPaymentError(null)
    try {
      const fullAddress = form.cityArea.trim()
        ? `${form.address.trim()}, ${form.cityArea.trim()}`
        : form.address.trim()

      const order = await ordersApi.create({
        customer: form.fullName.trim(),
        email: user?.email || "",
        phone: form.mpesaPhone.trim() || form.phoneNumber.trim(),
        items: cart.items.map((i) => ({
          product_id: i.id,
          name: i.name,
          quantity: i.quantity,
          unit_price: i.price,
          price: i.price,
          prep_style: i.options?.side || "",
        })),
        subtotal,
        total,
        delivery_fee: deliveryFee,
        delivery_address: {
          street: fullAddress,
          city: form.cityArea.trim() || "Direct Delivery",
          customerName: form.fullName.trim(),
          phone: form.mpesaPhone.trim() || form.phoneNumber.trim(),
        },
        notes: form.deliveryInstructions.trim(),
        paymentMethod: "mpesa",
      })
      setPlacedOrderId(order.id)

      const initRes = await paymentsApi.initiate({
        order_id: order.id,
        phone_number: form.mpesaPhone.trim(),
      })

      setPaymentMessage(initRes.message || "Payment prompt sent to your phone. Enter your PIN to confirm.")
      setIsWaitingPayment(true)
      setIsSubmitting(false)
      pollPaymentStatus(order.id)
    } catch (err: any) {
      setIsSubmitting(false)
      setPaymentError(err.message || "Could not start payment. Please check your phone number and try again.")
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
      const initRes = await paymentsApi.retry(placedOrderId, form.mpesaPhone.trim())
      setPaymentMessage(initRes.message || "Payment prompt resent. Enter your PIN to confirm.")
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
      await paymentsApi.cancel(placedOrderId).catch(() => {})
    }
    setIsWaitingPayment(false)
    setPaymentError("Payment cancelled. You can retry whenever you are ready.")
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-[#FCF9F2] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200/90 shadow-xs p-7 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 text-emerald-700" strokeWidth={2.5} />
            </div>
            <h1 className="text-2xl font-bold text-gray-950">Order confirmed</h1>
            <p className="text-sm text-gray-600">
              Your order is now queued for fresh preparation.
            </p>
          </div>

          <div className="bg-[#FCF9F2] rounded-xl border border-stone-200 p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-500">Order number</span>
              <span className="font-bold text-gray-950 font-mono">#{String(placedOrderId).slice(0, 8)}</span>
            </div>
            {mpesaReceipt && (
              <div className="flex justify-between">
                <span className="text-gray-500">Receipt</span>
                <span className="font-bold text-emerald-700">{mpesaReceipt}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Delivering to</span>
              <span className="font-semibold text-gray-950 text-right max-w-[200px] truncate">{form.address}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-stone-200">
              <span className="font-semibold text-gray-700">Total paid</span>
              <span className="font-bold text-[#EA3E28]">KSh {formatPrice(total)}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              href={`/order?id=${encodeURIComponent(placedOrderId)}`}
              onClick={() => clearCart()}
              className="w-full h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold inline-flex items-center justify-center transition-colors"
            >
              Track order live
            </Link>
            <Link
              href="/menu"
              onClick={() => clearCart()}
              className="w-full h-11 rounded-xl border border-stone-300 hover:border-gray-900 text-gray-800 text-sm font-semibold inline-flex items-center justify-center transition-colors"
            >
              Back to menu
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FCF9F2] text-gray-900">
      {/* Focused Checkout Top Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/menu" className="flex items-center gap-2 text-gray-700 hover:text-gray-950 transition-colors shrink-0">
            <ArrowLeft className="w-4 h-4" />
            <span className="font-semibold text-sm hidden sm:inline">Back to menu</span>
          </Link>

          <StepIndicator step={step} />

          <Link href="/" className="shrink-0 flex items-center">
            <div className="relative w-[105px] h-[34px]">
              <Image src="/logo2.png" alt="M-Fish" fill className="object-contain object-right" priority />
            </div>
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-5 sm:py-8 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left Panels */}
        <div className="space-y-5">
          {stepError && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#EA3E28]" />
              <span>{stepError}</span>
            </div>
          )}

          {/* STEP 1: Delivery Details */}
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-8 space-y-5">
              <div>
                <h1 className="text-xl font-bold text-gray-950">Delivery details</h1>
                <p className="text-sm text-gray-500 mt-1">
                  Enter where your order should be delivered. Our system automatically dispatches the best kitchen for your area.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-name" className={labelCls}>
                    Full name
                  </label>
                  <input
                    id="checkout-name"
                    name="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="checkout-phone" className={labelCls}>
                    Phone number
                  </label>
                  <input
                    id="checkout-phone"
                    name="phoneNumber"
                    type="tel"
                    value={form.phoneNumber}
                    onChange={handleChange}
                    placeholder="Active phone for delivery updates"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-address" className={labelCls}>
                    Street address / building
                  </label>
                  <input
                    id="checkout-address"
                    name="address"
                    type="text"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="House no., street, or building"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="checkout-area" className={labelCls}>
                    Neighborhood / city <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="checkout-area"
                    name="cityArea"
                    type="text"
                    value={form.cityArea}
                    onChange={handleChange}
                    placeholder="Area or estate name"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className={labelCls}>Delivery speed</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DELIVERY_OPTIONS.map((opt) => {
                    const selected = deliveryOption.id === opt.id
                    const effectiveFee = opt.id === "standard" && subtotal >= 2000 ? 0 : opt.fee
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDeliveryOption(opt)}
                        className={`p-3.5 rounded-xl border text-left transition-colors ${
                          selected
                            ? "border-[#EA3E28] bg-red-50/40"
                            : "border-stone-200 hover:border-stone-400 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-gray-950">{opt.label}</span>
                          <span className="text-xs font-bold text-gray-900 tabular-nums">
                            {effectiveFee === 0 ? "Free" : `KSh ${effectiveFee}`}
                          </span>
                        </div>
                        <span className="block text-xs text-gray-500 mt-0.5">{opt.eta}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-instructions" className={labelCls}>
                  Delivery note <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <textarea
                  id="checkout-instructions"
                  name="deliveryInstructions"
                  rows={2}
                  value={form.deliveryInstructions}
                  onChange={handleChange}
                  placeholder="Gate code, landmarks, or drop-off note"
                  className="w-full p-3 rounded-lg bg-white border border-gray-300 text-sm text-gray-950 placeholder:text-gray-400 focus:border-gray-950 focus:outline-none transition-colors resize-none"
                />
              </div>

              <button
                type="button"
                onClick={goNext}
                className="w-full h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Continue to review</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 2: Review Order */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-7 space-y-5">
                <h2 className="text-lg font-bold text-gray-950">Review your order</h2>
                <div>
                  {cart.items.map((item) => (
                    <OrderItemRow
                      key={item.id}
                      item={item}
                      onRemove={removeFromCart}
                      onAdjust={updateQuantity}
                    />
                  ))}
                </div>

                <div className="pt-2 space-y-2">
                  <label htmlFor="promo-code" className="block text-xs font-semibold text-gray-700">
                    Promo code <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="promo-code"
                      type="text"
                      placeholder="e.g. FISH20"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      className="flex-1 h-10 px-3.5 rounded-lg border border-gray-300 bg-white text-sm text-gray-950 outline-none focus:border-gray-950"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={validatingPromo || !promoCode.trim()}
                      className="px-4 h-10 rounded-lg bg-gray-950 hover:bg-[#EA3E28] text-white font-semibold text-xs transition-colors disabled:opacity-50"
                    >
                      {validatingPromo ? "Checking..." : "Apply"}
                    </button>
                  </div>
                  {promoMessage && <p className="text-xs font-semibold text-emerald-700">{promoMessage}</p>}
                  {promoError && <p className="text-xs font-semibold text-[#EA3E28]">{promoError}</p>}
                </div>

                <PriceSummary
                  subtotal={subtotal}
                  discount={appliedDiscount}
                  deliveryFee={deliveryFee}
                  total={total}
                />
              </div>

              <div className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-6 space-y-2 text-sm">
                <h3 className="font-bold text-gray-950">Delivering to</h3>
                <p className="text-gray-700">{form.fullName} · {form.phoneNumber}</p>
                <p className="text-gray-600">
                  {form.address}{form.cityArea ? `, ${form.cityArea}` : ""}
                </p>
                {form.deliveryInstructions && (
                  <p className="text-xs text-gray-500 pt-1">Note: {form.deliveryInstructions}</p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  className="h-11 px-5 rounded-xl border border-stone-300 hover:border-gray-900 font-semibold text-sm text-gray-800 bg-white transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="flex-1 h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Continue to payment</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Payment */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-8 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-950">Mobile money payment</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Enter your M-Pesa number to receive a secure payment prompt on your phone.
                  </p>
                </div>

                <div>
                  <label htmlFor="mpesa-phone" className={labelCls}>
                    M-Pesa phone number
                  </label>
                  <input
                    id="mpesa-phone"
                    name="mpesaPhone"
                    type="tel"
                    value={form.mpesaPhone}
                    onChange={handleChange}
                    placeholder="07XXXXXXXX or 2547XXXXXXXX"
                    className={inputCls}
                  />
                </div>

                {paymentError && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
                    <p className="text-xs text-red-700 font-semibold flex items-start gap-2">
                      <X className="w-4 h-4 shrink-0 text-[#EA3E28]" />
                      <span>{paymentError}</span>
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleRetryPayment}
                        disabled={isSubmitting}
                        className="px-3.5 py-2 bg-[#EA3E28] hover:bg-[#d3331f] text-white font-semibold text-xs rounded-lg transition-colors"
                      >
                        Retry payment
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentError(null)}
                        className="px-3.5 py-2 border border-stone-300 bg-white text-gray-700 font-semibold text-xs rounded-lg"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  className="h-11 px-5 rounded-xl border border-stone-300 hover:border-gray-900 font-semibold text-sm text-gray-800 bg-white transition-colors"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting || isWaitingPayment}
                  className="flex-1 h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {isSubmitting ? "Sending prompt..." : `Pay KSh ${formatPrice(total)}`}
                </button>
              </div>

              {isWaitingPayment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
                  <div className="bg-white w-full max-w-md rounded-2xl border border-stone-200 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
                    <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                      <Phone className="w-6 h-6 text-emerald-700" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-bold text-gray-950">Check your phone</h3>
                      <p className="text-sm text-gray-600">
                        Enter your PIN on <span className="font-semibold text-gray-950">{form.mpesaPhone}</span> to authorize <span className="font-semibold text-[#EA3E28]">KSh {formatPrice(total)}</span>.
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-xs font-medium text-gray-600 bg-[#FCF9F2] py-3 rounded-xl border border-stone-200">
                      <div className="w-3.5 h-3.5 border-2 border-[#EA3E28] border-t-transparent rounded-full animate-spin" />
                      <span>{paymentMessage || "Waiting for confirmation..."}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCancelPayment}
                      className="w-full h-10 rounded-xl border border-stone-300 text-xs font-semibold text-gray-700 hover:bg-stone-50"
                    >
                      Cancel payment
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar Summary */}
        <div className="hidden lg:block">
          <div className="sticky top-24 bg-white rounded-2xl border border-stone-200/90 p-6 space-y-4">
            <h3 className="font-bold text-gray-950 flex items-center gap-2 text-base">
              <ShoppingBag className="w-4 h-4 text-[#EA3E28]" />
              <span>Order summary</span>
            </h3>
            <div>
              {cart.items.map((item) => (
                <OrderItemRow key={item.id} item={item} />
              ))}
            </div>
            <PriceSummary
              subtotal={subtotal}
              discount={appliedDiscount}
              deliveryFee={deliveryFee}
              total={total}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
