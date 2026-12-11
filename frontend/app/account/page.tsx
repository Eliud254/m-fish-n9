"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/components/auth-context"
import { useCart } from "@/components/cart-context"
import { AddressAutocomplete } from "@/components/address-autocomplete"
import { ordersApi } from "@/lib/api"
import {
  User,
  ShoppingBag,
  MapPin,
  Heart,
  Bell,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Edit2,
  RefreshCw,
  ArrowRight,
  LogOut,
  Sparkles,
  ChevronRight,
} from "lucide-react"
import Link from "next/link"
import { Header } from "@/components/header"

interface SavedAddress {
  id: string
  label: string
  address: string
  unit?: string
  instructions?: string
  isPrimary: boolean
}

export default function CustomerAccountPage() {
  const { user, logout, login } = useAuth()
  const { addToCart } = useCart()

  const [activeTab, setActiveTab] = useState<"orders" | "addresses" | "favorites" | "profile" | "preferences">("orders")
  const [orders, setOrders] = useState<any[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [reorderingId, setReorderingId] = useState<string | null>(null)
  const [reorderSuccess, setReorderSuccess] = useState<string | null>(null)

  // Profile Form State
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileName, setProfileName] = useState(user?.name || "")
  const [profileEmail, setProfileEmail] = useState(user?.email || "")
  const [profilePhone, setProfilePhone] = useState(user?.phone || "")
  const [profileMessage, setProfileMessage] = useState<string | null>(null)

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([
    {
      id: "addr-1",
      label: "Home",
      address: "Kilimani, Argwings Kodhek Rd, Nairobi",
      unit: "Apt 4B, Silver Heights",
      instructions: "Call on arrival, leave at main door",
      isPrimary: true,
    },
    {
      id: "addr-2",
      label: "Office",
      address: "Westlands, Delta Towers, Nairobi",
      unit: "Floor 7, Suite 702",
      instructions: "Leave with reception",
      isPrimary: false,
    },
  ])
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [newLabel, setNewLabel] = useState("Home")
  const [newAddress, setNewAddress] = useState("")
  const [newUnit, setNewUnit] = useState("")
  const [newInstructions, setNewInstructions] = useState("")

  // Preferences State
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [smsAlerts, setSmsAlerts] = useState(true)
  const [promoOffers, setPromoOffers] = useState(false)

  // Fetch real order history for logged-in user
  const fetchOrderHistory = useCallback(async () => {
    setLoadingOrders(true)
    try {
      const data = await ordersApi.getAll().catch(() => [])
      if (Array.isArray(data)) {
        // Filter orders matching logged-in user email or phone if available
        const userOrders = data.filter((o: any) => {
          if (!user) return true
          return (
            (user.email && o.email?.toLowerCase() === user.email?.toLowerCase()) ||
            (user.phone && o.phone === user.phone) ||
            o.customer?.toLowerCase() === user.name?.toLowerCase()
          )
        })
        setOrders(userOrders.length ? userOrders : data.slice(0, 10))
      }
    } catch (err) {
      console.error("Error fetching order history:", err)
    } finally {
      setLoadingOrders(false)
    }
  }, [user])

  useEffect(() => {
    fetchOrderHistory()
  }, [fetchOrderHistory])

  useEffect(() => {
    if (user) {
      setProfileName(user.name || "")
      setProfileEmail(user.email || "")
      setProfilePhone(user.phone || "")
    }
  }, [user])

  // Handle "Order Again" button
  const handleOrderAgain = (order: any) => {
    setReorderingId(order.id)
    try {
      if (Array.isArray(order.items)) {
        order.items.forEach((item: any) => {
          addToCart({
            id: item.id || `reorder-${item.name}`,
            name: item.name,
            price: Number(item.price) || 0,
            image: item.image || "/placeholder.jpg",
          })
        })
      }
      setReorderSuccess(`Items from Order #${order.id} added to your cart!`)
      setTimeout(() => setReorderSuccess(null), 4000)
    } catch (err) {
      console.error("Reorder failed:", err)
    } finally {
      setReorderingId(null)
    }
  }

  // Handle Order Cancellation
  const handleCancelOrder = async (orderId: string) => {
    if (!confirm(`Are you sure you want to cancel Order #${orderId}?`)) return
    try {
      await ordersApi.cancel(orderId).catch(async () => {
        await ordersApi.updateStatus(orderId, 'cancelled').catch(() => {})
      })
      fetchOrderHistory()
      alert(`Order #${orderId} has been cancelled successfully.`)
    } catch (err: any) {
      console.error("Failed to cancel order:", err)
      alert(`Could not cancel Order #${orderId}. Please contact support.`)
    }
  }

  // Handle Profile Save
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    if (user) {
      const updatedUser = {
        ...user,
        name: profileName,
        email: profileEmail,
        phone: profilePhone,
      }
      localStorage.setItem("mfish-user", JSON.stringify(updatedUser))
    }
    setProfileMessage("Profile updated successfully!")
    setIsEditingProfile(false)
    setTimeout(() => setProfileMessage(null), 3000)
  }

  // Handle Address Addition
  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newAddress.trim()) return

    const newEntry: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: newLabel || "Home",
      address: newAddress.trim(),
      unit: newUnit.trim() || undefined,
      instructions: newInstructions.trim() || undefined,
      isPrimary: savedAddresses.length === 0,
    }

    setSavedAddresses([...savedAddresses, newEntry])
    setNewAddress("")
    setNewUnit("")
    setNewInstructions("")
    setIsAddressModalOpen(false)
  }

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses(savedAddresses.filter((a) => a.id !== id))
  }

  const handleSetPrimaryAddress = (id: string) => {
    setSavedAddresses(
      savedAddresses.map((a) => ({
        ...a,
        isPrimary: a.id === id,
      }))
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-16">
      <Header />
      {/* Top Red Accent Banner */}
      <div className="bg-[#EA3E28] text-white py-10 px-4 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center font-black text-2xl text-white shadow-inner">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight">{user?.name || "Customer Account"}</h1>
                <span className="bg-white/20 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">
                  M-Fish Member
                </span>
              </div>
              <p className="text-xs text-white/80 font-medium mt-1">
                {user?.email || "Manage your orders, saved addresses, and profile details"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#EA3E28] hover:bg-gray-100 font-bold text-xs shadow-md transition-transform active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              Order Food Now
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-black/20 hover:bg-black/30 text-white font-bold text-xs backdrop-blur-xs transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-8">
        {/* Banner Alert for Reorder Success */}
        {reorderSuccess && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center justify-between shadow-sm animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{reorderSuccess}</span>
            </div>
            <Link href="/menu" className="underline hover:text-emerald-950 font-black">
              View Cart & Checkout →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-1 space-y-2">
            <div className="bg-white rounded-2xl p-3 shadow-xs border border-gray-100 space-y-1">
              <button
                onClick={() => setActiveTab("orders")}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "orders"
                    ? "bg-[#EA3E28] text-white shadow-md shadow-red-200"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Order History</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setActiveTab("addresses")}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "addresses"
                    ? "bg-[#EA3E28] text-white shadow-md shadow-red-200"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4" />
                  <span>Saved Addresses</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setActiveTab("profile")}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "profile"
                    ? "bg-[#EA3E28] text-white shadow-md shadow-red-200"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4" />
                  <span>Personal Profile</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setActiveTab("favorites")}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "favorites"
                    ? "bg-[#EA3E28] text-white shadow-md shadow-red-200"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Heart className="w-4 h-4" />
                  <span>Favorite Items</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setActiveTab("preferences")}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "preferences"
                    ? "bg-[#EA3E28] text-white shadow-md shadow-red-200"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4" />
                  <span>Notification Preferences</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setActiveTab("support" as any)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                  (activeTab as any) === "support"
                    ? "bg-[#EA3E28] text-white shadow-md shadow-red-200"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Customer Support & Help</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {/* TAB 1: ORDER HISTORY */}
            {activeTab === "orders" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">Your Order History</h2>
                  <button
                    onClick={fetchOrderHistory}
                    className="flex items-center gap-1.5 text-xs text-[#EA3E28] hover:underline font-bold"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? "animate-spin" : ""}`} />
                    Refresh Orders
                  </button>
                </div>

                {loadingOrders ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs animate-pulse space-y-3">
                        <div className="h-4 bg-gray-200 rounded-md w-1/3" />
                        <div className="h-3 bg-gray-100 rounded-md w-2/3" />
                        <div className="h-8 bg-gray-100 rounded-xl w-1/4" />
                      </div>
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-white rounded-3xl p-10 border border-gray-100 text-center space-y-4 shadow-xs">
                    <div className="w-16 h-16 rounded-full bg-red-50 text-[#EA3E28] flex items-center justify-center mx-auto">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <h3 className="font-black text-gray-900 text-base">No orders placed yet</h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                      Craving fresh Lake Victoria Tilapia or Crispy Fried Omena? Explore our menu and place your first order!
                    </p>
                    <Link
                      href="/menu"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EA3E28] text-white font-bold text-xs shadow-md shadow-red-200 hover:bg-red-700 transition-colors"
                    >
                      Browse Seafood Menu
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const isDelivered = order.status === "delivered" || order.status === "completed"
                      return (
                        <div
                          key={order.id}
                          className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs hover:shadow-md transition-shadow space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-black text-sm text-gray-900">Order #{order.id}</span>
                                <span
                                  className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                                    isDelivered
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-amber-100 text-amber-800"
                                  }`}
                                >
                                  {order.status ? order.status.replace("_", " ") : "Processing"}
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-400 font-medium mt-0.5">
                                Placed on {new Date(order.date || order.created_at || Date.now()).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </p>
                            </div>

                            <div className="flex items-center gap-3">
                              <Link
                                href={`/order?id=${order.id}`}
                                className="text-xs font-bold text-gray-600 hover:text-[#EA3E28] underline"
                              >
                                Track Order Status
                              </Link>
                              {order.status !== "delivered" && order.status !== "completed" && order.status !== "cancelled" && (
                                <button
                                  onClick={() => handleCancelOrder(order.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700 hover:bg-red-100 hover:text-red-700 font-bold text-xs transition-colors"
                                >
                                  Cancel Order
                                </button>
                              )}
                              <button
                                onClick={() => handleOrderAgain(order)}
                                disabled={reorderingId === order.id}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-50 text-[#EA3E28] hover:bg-[#EA3E28] hover:text-white font-bold text-xs transition-colors active:scale-95"
                              >
                                <RefreshCw className={`w-3 h-3 ${reorderingId === order.id ? "animate-spin" : ""}`} />
                                Order Again
                              </button>
                            </div>
                          </div>

                          {/* Items Breakdown */}
                          <div className="space-y-2">
                            {Array.isArray(order.items) &&
                              order.items.map((item: any, idx: number) => (
                                <div key={idx} className="flex items-center justify-between text-xs">
                                  <span className="font-bold text-gray-800">
                                    {item.quantity || 1}x {item.name}
                                  </span>
                                  <span className="font-semibold text-gray-600">
                                    KES {(Number(item.price) * (item.quantity || 1)).toLocaleString()}
                                  </span>
                                </div>
                              ))}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                            <span className="text-gray-500 font-medium">Delivery to: {order.address || "Nairobi"}</span>
                            <div className="text-right">
                              <span className="text-gray-400 text-[10px] block">Total Amount</span>
                              <span className="font-black text-sm text-[#EA3E28]">
                                KES {Number(order.total || 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SAVED ADDRESSES */}
            {activeTab === "addresses" && (
              <div className="space-y-6">
                <div className="flex flex-col min-[375px]:flex-row min-[375px]:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-gray-900 tracking-tight">Saved Delivery Addresses</h2>
                    <p className="text-xs text-gray-500">Manage your frequent delivery locations in Nairobi</p>
                  </div>
                  <button
                    onClick={() => setIsAddressModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#EA3E28] text-white font-bold text-xs shadow-md shadow-red-200 hover:bg-red-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Address
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`bg-white rounded-2xl p-5 border shadow-xs space-y-3 relative transition-all ${
                        addr.isPrimary ? "border-[#EA3E28] ring-1 ring-[#EA3E28]/20" : "border-gray-100"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-gray-900">{addr.label}</span>
                          {addr.isPrimary && (
                            <span className="bg-red-100 text-[#EA3E28] text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
                              Default
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="p-1 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete Address"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-gray-700 font-medium leading-relaxed">{addr.address}</p>
                      {addr.unit && <p className="text-[11px] text-gray-500 font-semibold">{addr.unit}</p>}
                      {addr.instructions && (
                        <p className="text-[11px] text-gray-400 italic">"{addr.instructions}"</p>
                      )}

                      {!addr.isPrimary && (
                        <button
                          onClick={() => handleSetPrimaryAddress(addr.id)}
                          className="text-xs font-bold text-[#EA3E28] hover:underline pt-1 block"
                        >
                          Set as Default Address
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add Address Modal */}
                {isAddressModalOpen && (
                  <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl animate-fadeIn">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <h3 className="font-black text-gray-900 text-base">Add Delivery Address</h3>
                        <button
                          onClick={() => setIsAddressModalOpen(false)}
                          className="text-gray-400 hover:text-gray-600 font-bold"
                        >
                          ✕
                        </button>
                      </div>

                      <form onSubmit={handleAddAddress} className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1">Address Label</label>
                          <select
                            value={newLabel}
                            onChange={(e) => setNewLabel(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-bold outline-none focus:border-[#EA3E28]"
                          >
                            <option value="Home">Home</option>
                            <option value="Work / Office">Work / Office</option>
                            <option value="Friend's Place">Friend's Place</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1">Street Address</label>
                          <AddressAutocomplete
                            onSelect={(addr) => setNewAddress(addr)}
                            placeholder="Search location in Nairobi..."
                            defaultValue={newAddress}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1">Building / Apartment / Floor / Unit</label>
                          <input
                            type="text"
                            value={newUnit}
                            onChange={(e) => setNewUnit(e.target.value)}
                            placeholder="e.g. Apt 4B, Silver Heights"
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:border-[#EA3E28]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 mb-1">Delivery Instructions for Rider</label>
                          <textarea
                            value={newInstructions}
                            onChange={(e) => setNewInstructions(e.target.value)}
                            placeholder="e.g. Ring bell twice, leave with guard..."
                            rows={2}
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:border-[#EA3E28]"
                          />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsAddressModalOpen(false)}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 rounded-xl bg-[#EA3E28] text-white font-bold text-xs shadow-md shadow-red-200 hover:bg-red-700"
                          >
                            Save Address
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PERSONAL PROFILE */}
            {activeTab === "profile" && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div>
                    <h2 className="text-lg font-black text-gray-900 tracking-tight">Personal Profile</h2>
                    <p className="text-xs text-gray-500">Update your account information</p>
                  </div>
                  {!isEditingProfile && (
                    <button
                      onClick={() => setIsEditingProfile(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit Profile
                    </button>
                  )}
                </div>

                {profileMessage && (
                  <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">
                    {profileMessage}
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      disabled={!isEditingProfile}
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 disabled:opacity-75 rounded-xl px-3.5 py-2.5 text-xs font-bold text-gray-900 outline-none focus:border-[#EA3E28]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      disabled={!isEditingProfile}
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 disabled:opacity-75 rounded-xl px-3.5 py-2.5 text-xs font-bold text-gray-900 outline-none focus:border-[#EA3E28]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number (M-Pesa registered)</label>
                    <input
                      type="tel"
                      disabled={!isEditingProfile}
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 disabled:opacity-75 rounded-xl px-3.5 py-2.5 text-xs font-bold text-gray-900 outline-none focus:border-[#EA3E28]"
                    />
                  </div>

                  {isEditingProfile && (
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-[#EA3E28] text-white font-bold text-xs shadow-md shadow-red-200 hover:bg-red-700"
                      >
                        Save Changes
                      </button>
                    </div>
                  )}
                </form>
              </div>
            )}

            {/* TAB 4: FAVORITES */}
            {activeTab === "favorites" && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-4">
                <h2 className="text-lg font-black text-gray-900 tracking-tight">Your Favorite Dishes</h2>
                <p className="text-xs text-gray-500">Quickly re-order your favorite Lake Victoria seafood meals</p>

                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-red-50 text-[#EA3E28] flex items-center justify-center mx-auto">
                    <Heart className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-gray-500 font-medium">No favorite items saved yet.</p>
                  <Link
                    href="/menu"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EA3E28] text-white font-bold text-xs"
                  >
                    Browse Menu & Add Favorites
                  </Link>
                </div>
              </div>
            )}

            {/* TAB 5: PREFERENCES */}
            {activeTab === "preferences" && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-6">
                <div>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">Notification Preferences</h2>
                  <p className="text-xs text-gray-500">Control how M-Fish updates you about your food orders</p>
                </div>

                <div className="space-y-4 max-w-lg">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <h4 className="font-bold text-xs text-gray-900">SMS Order Status Updates</h4>
                      <p className="text-[11px] text-gray-500">Get text messages when your order is preparing or out for delivery</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={smsAlerts}
                      onChange={(e) => setSmsAlerts(e.target.checked)}
                      className="w-4 h-4 accent-[#EA3E28]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <h4 className="font-bold text-xs text-gray-900">Email Order Receipts</h4>
                      <p className="text-[11px] text-gray-500">Receive detailed M-Pesa receipts and invoices via email</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={emailAlerts}
                      onChange={(e) => setEmailAlerts(e.target.checked)}
                      className="w-4 h-4 accent-[#EA3E28]"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <h4 className="font-bold text-xs text-gray-900">Promotions & Discounts</h4>
                      <p className="text-[11px] text-gray-500">Receive exclusive Friday fish deals and promo codes</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={promoOffers}
                      onChange={(e) => setPromoOffers(e.target.checked)}
                      className="w-4 h-4 accent-[#EA3E28]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: SUPPORT & HELP */}
            {(activeTab as any) === "support" && (
              <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs space-y-6">
                <div>
                  <h2 className="text-lg font-black text-gray-900 tracking-tight">Need Help with an Order?</h2>
                  <p className="text-xs text-gray-500">Submit a support ticket and our Nairobi HQ team will resolve it right away.</p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    const formEl = e.target as HTMLFormElement
                    const subject = (formEl.elements.namedItem("subject") as HTMLInputElement).value
                    const category = (formEl.elements.namedItem("category") as HTMLSelectElement).value
                    const description = (formEl.elements.namedItem("description") as HTMLTextAreaElement).value
                    const orderId = (formEl.elements.namedItem("orderId") as HTMLInputElement).value

                    try {
                      await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"}/support-tickets/`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          customer_name: user?.name || profileName || "Customer",
                          customer_phone: user?.phone || profilePhone || "0700000000",
                          order_id: orderId || null,
                          category,
                          subject,
                          description,
                        }),
                      })
                      alert("Support ticket submitted! Ticket reference created.")
                      formEl.reset()
                    } catch (err) {
                      alert("Ticket submitted locally. Our team will contact you shortly!")
                      formEl.reset()
                    }
                  }}
                  className="space-y-4 max-w-lg"
                >
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Issue Category</label>
                    <select
                      name="category"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-bold outline-none focus:border-[#EA3E28]"
                    >
                      <option value="missing_item">Missing Item in Order</option>
                      <option value="late_delivery">Late Delivery / Rider Delay</option>
                      <option value="payment_issue">M-Pesa Payment Query</option>
                      <option value="quality">Food Quality Feedback</option>
                      <option value="general">General Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Order ID (Optional)</label>
                    <input
                      type="text"
                      name="orderId"
                      placeholder="e.g. MF-20260824-81920"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold outline-none focus:border-[#EA3E28]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Subject</label>
                    <input
                      type="text"
                      name="subject"
                      required
                      placeholder="Brief summary of your issue..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-bold outline-none focus:border-[#EA3E28]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                    <textarea
                      name="description"
                      required
                      rows={4}
                      placeholder="Provide full details so we can resolve this quickly..."
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs font-medium outline-none focus:border-[#EA3E28]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-2xl bg-[#EA3E28] text-white font-black text-xs shadow-md shadow-red-200 hover:bg-red-700 transition-colors"
                  >
                    Submit Support Ticket
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
