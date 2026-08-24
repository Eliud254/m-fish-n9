"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { X, Plus, Minus, Check } from "lucide-react"

const BRAND = "#EA3E28"

// ─── Customization Data Definitions ─────────────────────────────────────────

export const PORTION_SIZES = [
  { id: "reg", label: "Regular / Medium", price: 0, desc: "Standard single serving fish" },
  { id: "large", label: "Large", price: 150, desc: "+150g extra juicy portion" },
  { id: "jumbo", label: "Extra Large / Jumbo", price: 300, desc: "Feast size whole catch for big appetites" },
]

export const CHOICES_OF_SIDE = [
  { id: "ugali", label: "Ugali (Brown / White)", price: 0, desc: "Traditional maize or millet ugali" },
  { id: "chips", label: "Chips (Fries)", price: 50, desc: "Crispy golden potato fries" },
  { id: "chapati", label: "Chapati (2 pcs)", price: 0, desc: "Soft layered Kenyan flatbreads" },
  { id: "coconut_rice", label: "Coconut Rice", price: 70, desc: "Fragrant coastal coconut infused rice" },
]

export const BEVERAGES = [
  { id: "none", label: "No Drink", price: 0, desc: "Skip beverage" },
  { id: "sprite", label: "Sprite 500ml", price: 100, desc: "Chilled lemon-lime soda" },
  { id: "fanta", label: "Fanta Orange 500ml", price: 100, desc: "Refreshing orange fizz" },
  { id: "mango", label: "Fresh Mango Juice", price: 150, desc: "100% natural cold-pressed mango" },
  { id: "passion", label: "Fresh Passion Juice", price: 150, desc: "Natural tropical passion juice" },
  { id: "water", label: "Mineral Water 500ml", price: 50, desc: "Purified natural spring water" },
]

export const PREP_CONDIMENTS = [
  { id: "kachumbari", label: "Extra Kachumbari", price: 50, desc: "Fresh tomato, onion & coriander salad" },
  { id: "salt", label: "Add Salt / Salt on the side", price: 0, desc: "Extra seasoning packet" },
  { id: "chilli", label: "Add Chilli / Pilipili on the side", price: 0, desc: "Fresh crushed hot chilli pepper" },
  { id: "lemon", label: "Lemon Wedges", price: 0, desc: "Fresh citrus slice" },
  { id: "tartar", label: "Extra Tartar Sauce / Fish Sauce", price: 40, desc: "Creamy herb tartar dip" },
]

interface ItemModalProps {
  item: any
  onClose: () => void
  onAdd: (configuredItem: any) => void
}

export function ItemModal({ item, onClose, onAdd }: ItemModalProps) {
  const [qty, setQty] = useState(1)
  const [selectedSize, setSelectedSize] = useState(PORTION_SIZES[0])
  const [selectedSide, setSelectedSide] = useState(CHOICES_OF_SIDE[0])
  const [selectedDrink, setSelectedDrink] = useState(BEVERAGES[0])
  const [selectedCondiments, setSelectedCondiments] = useState<string[]>([])
  const [specialInstructions, setSpecialInstructions] = useState("")

  // Prevent page scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = "auto"
    }
  }, [])

  // Calculate Base + Extra Prices
  const basePrice = Number(item.priceValue ?? item.price) || 0
  const sizeExtra = selectedSize.price
  const sideExtra = selectedSide.price
  const drinkExtra = selectedDrink.price
  const condimentsExtra = selectedCondiments.reduce((sum, condId) => {
    const found = PREP_CONDIMENTS.find((c) => c.id === condId)
    return sum + (found ? found.price : 0)
  }, 0)

  const unitTotal = basePrice + sizeExtra + sideExtra + drinkExtra + condimentsExtra
  const grandTotal = unitTotal * qty

  const toggleCondiment = (condId: string) => {
    setSelectedCondiments((prev) =>
      prev.includes(condId) ? prev.filter((id) => id !== condId) : [...prev, condId]
    )
  }

  const handleAddToCart = () => {
    const formattedCondiments = selectedCondiments
      .map((id) => PREP_CONDIMENTS.find((c) => c.id === id)?.label)
      .filter(Boolean) as string[]

    const configuredItem = {
      id: item.id,
      name: `${item.label || item.name} (${selectedSize.label})`,
      price: unitTotal,
      quantity: qty,
      image: item.image || "/fish_ugali.jpg",
      description: item.desc || item.description,
      options: {
        size: selectedSize.label,
        side: selectedSide.label,
        drink: selectedDrink.id !== "none" ? selectedDrink.label : undefined,
        condiments: formattedCondiments,
        specialInstructions: specialInstructions.trim() || undefined,
      },
    }

    onAdd(configuredItem)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />

      {/* DoorDash Sheet / Centered Card */}
      <div className="relative bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[88vh] z-10">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors shadow-md"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Hero Banner Header */}
        <div className="relative w-full h-44 sm:h-48 shrink-0 bg-stone-900">
          <Image
            src={item.image || "/fish_ugali.jpg"}
            alt={item.label || item.name}
            fill
            className="object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          {item.tag && (
            <span
              className="absolute top-3.5 left-3.5 text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm"
              style={{ background: BRAND }}
            >
              {item.tag}
            </span>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-5">
            <h2 className="text-xl font-extrabold text-white leading-tight drop-shadow-md">
              {item.label || item.name}
            </h2>
            <p className="text-sm font-bold text-white/90 mt-0.5">
              Base Price: KSh {basePrice.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Scrollable Customization Content */}
        <div className="overflow-y-auto flex-1 p-5 space-y-6">
          
          {/* Description */}
          {item.desc || item.description ? (
            <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-2xl border border-gray-100">
              {item.desc || item.description}
            </p>
          ) : null}

          {/* SECTION 1: Portion / Fish Size (Required) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-sm">1. Portion / Fish Size</h3>
              <span className="text-[10px] font-black text-[#EA3E28] bg-red-50 border border-red-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Required
              </span>
            </div>

            <div className="space-y-2">
              {PORTION_SIZES.map((size) => {
                const isSelected = selectedSize.id === size.id
                return (
                  <label
                    key={size.id}
                    onClick={() => setSelectedSize(size)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? "border-[#EA3E28] bg-red-50/50 shadow-2xs"
                        : "border-gray-100 hover:border-gray-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-[#EA3E28]" : "border-gray-300"
                        }`}
                      >
                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#EA3E28]" />}
                      </div>
                      <div>
                        <p className={`text-xs font-extrabold ${isSelected ? "text-[#EA3E28]" : "text-gray-900"}`}>
                          {size.label}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{size.desc}</p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-gray-700">
                      {size.price > 0 ? `+KSh ${size.price}` : "KSh 0"}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* SECTION 2: Choice of Side (Required) */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-sm">2. Choice of Side</h3>
              <span className="text-[10px] font-black text-[#EA3E28] bg-red-50 border border-red-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Required
              </span>
            </div>

            <div className="space-y-2">
              {CHOICES_OF_SIDE.map((side) => {
                const isSelected = selectedSide.id === side.id
                return (
                  <label
                    key={side.id}
                    onClick={() => setSelectedSide(side)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? "border-[#EA3E28] bg-red-50/50 shadow-2xs"
                        : "border-gray-100 hover:border-gray-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-[#EA3E28]" : "border-gray-300"
                        }`}
                      >
                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#EA3E28]" />}
                      </div>
                      <div>
                        <p className={`text-xs font-extrabold ${isSelected ? "text-[#EA3E28]" : "text-gray-900"}`}>
                          {side.label}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{side.desc}</p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-gray-700">
                      {side.price > 0 ? `+KSh ${side.price}` : "KSh 0"}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* SECTION 3: Beverages & Drinks (Optional) */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-sm">3. Beverages & Drinks</h3>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Optional</span>
            </div>

            <div className="space-y-2">
              {BEVERAGES.map((drink) => {
                const isSelected = selectedDrink.id === drink.id
                return (
                  <label
                    key={drink.id}
                    onClick={() => setSelectedDrink(drink)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? "border-[#EA3E28] bg-red-50/50 shadow-2xs"
                        : "border-gray-100 hover:border-gray-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-[#EA3E28]" : "border-gray-300"
                        }`}
                      >
                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#EA3E28]" />}
                      </div>
                      <div>
                        <p className={`text-xs font-extrabold ${isSelected ? "text-[#EA3E28]" : "text-gray-900"}`}>
                          {drink.label}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{drink.desc}</p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-gray-700">
                      {drink.price > 0 ? `+KSh ${drink.price}` : "KSh 0"}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* SECTION 4: Preparation & Condiments (Optional Multi-Select) */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-gray-900 text-sm">4. Preparation & Condiments</h3>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Multi-Select</span>
            </div>

            <div className="space-y-2">
              {PREP_CONDIMENTS.map((cond) => {
                const isChecked = selectedCondiments.includes(cond.id)
                return (
                  <label
                    key={cond.id}
                    onClick={() => toggleCondiment(cond.id)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      isChecked
                        ? "border-[#EA3E28] bg-red-50/50 shadow-2xs"
                        : "border-gray-100 hover:border-gray-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isChecked ? "border-[#EA3E28] bg-[#EA3E28]" : "border-gray-300"
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                      </div>
                      <div>
                        <p className={`text-xs font-extrabold ${isChecked ? "text-[#EA3E28]" : "text-gray-900"}`}>
                          {cond.label}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{cond.desc}</p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-gray-700">
                      {cond.price > 0 ? `+KSh ${cond.price}` : "KSh 0"}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* SECTION 5: Special Instructions */}
          <div className="space-y-2 pt-4 border-t border-gray-100">
            <h3 className="font-extrabold text-gray-900 text-sm">5. Special Instructions</h3>
            <textarea
              rows={3}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="e.g., Please make the fish extra crispy, pack sauce separately..."
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3.5 text-xs font-medium text-gray-900 outline-none focus:border-[#EA3E28] focus:bg-white transition-colors"
            />
          </div>

        </div>

        {/* DoorDash Sticky Footer Action Bar */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-white shrink-0 shadow-lg">
          <div className="flex items-center gap-3">
            {/* Quantity Selector Counter */}
            <div className="flex items-center bg-gray-100 rounded-2xl h-12 shrink-0 border border-gray-200">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                className="w-11 h-12 flex items-center justify-center rounded-l-2xl hover:bg-gray-200 transition-colors disabled:opacity-30"
              >
                <Minus className="w-4 h-4 text-gray-900" />
              </button>
              <span className="w-7 text-center font-black text-gray-900 text-sm">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(qty + 1)}
                className="w-11 h-12 flex items-center justify-center rounded-r-2xl hover:bg-gray-200 transition-colors"
              >
                <Plus className="w-4 h-4 text-gray-900" />
              </button>
            </div>

            {/* Add to Cart Button displaying calculated total */}
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 h-12 rounded-2xl flex items-center justify-between px-6 text-white font-black text-sm transition-all hover:opacity-95 active:scale-[0.98] shadow-md shadow-red-200"
              style={{ background: BRAND }}
            >
              <span>Add to Cart</span>
              <span className="tabular-nums">KSh {grandTotal.toLocaleString()}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
