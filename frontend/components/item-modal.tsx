"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { X, Plus, Minus, Check } from "lucide-react"

export const PORTION_SIZES = [
  { id: "reg", label: "Regular", price: 0, desc: "Standard single portion" },
  { id: "large", label: "Large", price: 150, desc: "Generous cut (+150g)" },
  { id: "jumbo", label: "Sharing size", price: 300, desc: "Built for two or big appetites" },
]

export const CHOICES_OF_SIDE = [
  { id: "ugali", label: "Warm ugali", price: 0, desc: "White or brown maize meal" },
  { id: "chips", label: "Hand-cut chips", price: 50, desc: "Crisp golden fries" },
  { id: "chapati", label: "Soft chapati (2 pcs)", price: 0, desc: "Layered griddled flatbread" },
  { id: "coconut_rice", label: "Coconut rice", price: 70, desc: "Fragrant spiced coastal rice" },
]

export const BEVERAGES = [
  { id: "none", label: "No drink", price: 0, image: null as string | null },
  { id: "mango", label: "Fresh mango juice", price: 150, image: "/drinks/mango-juice.jpg" },
  { id: "passion", label: "Fresh passion juice", price: 150, image: "/drinks/passion-juice.jpg" },
  { id: "tamarind", label: "Tamarind cooler", price: 130, image: "/drinks/tamarind-cooler.jpg" },
  { id: "soda", label: "Sprite / Fanta / Coke", price: 100, image: "/drinks/soda.jpg" },
  { id: "water", label: "Still water 500ml", price: 60, image: "/drinks/mineral-water.jpg" },
]

export const PREP_CONDIMENTS = [
  { id: "kachumbari", label: "Extra kachumbari", price: 50 },
  { id: "salt", label: "Seasoning salt on the side", price: 0 },
  { id: "chilli", label: "Crushed chilli on the side", price: 0 },
  { id: "lemon", label: "Fresh lemon wedges", price: 0 },
  { id: "tartar", label: "Extra tartar sauce", price: 40 },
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

  useEffect(() => {
    document.body.style.overflow = "hidden"
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = "auto"
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [onClose])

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
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94dvh] sm:max-h-[88vh] z-10 border border-stone-200/80">
        {/* Clean Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-white/95 text-gray-900 hover:bg-white transition-colors shadow-sm border border-stone-200"
          aria-label="Close dish options"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Clean Uncluttered Photo Header */}
        <div className="relative w-full h-48 sm:h-52 shrink-0 bg-stone-100">
          <Image
            src={item.image || "/fish_ugali.jpg"}
            alt={item.label || item.name}
            fill
            className="object-cover object-center"
          />
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 px-5 sm:px-6 py-5 space-y-6">
          {/* Dish Title & Price cleanly below photo */}
          <div className="border-b border-stone-200 pb-4 space-y-1.5">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-950 leading-snug">
                {item.label || item.name}
              </h2>
              <span className="text-base font-bold text-gray-950 shrink-0 tabular-nums">
                KSh {basePrice.toLocaleString()}
              </span>
            </div>
            {(item.desc || item.description) && (
              <p className="text-sm text-gray-600 leading-relaxed">
                {item.desc || item.description}
              </p>
            )}
          </div>

          {/* 1. Portion size */}
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-bold text-gray-950">Portion size</h3>
              <span className="text-xs text-gray-500">Required · Choose 1</span>
            </div>

            <div className="border-t border-stone-200 divide-y divide-stone-200">
              {PORTION_SIZES.map((size) => {
                const isSelected = selectedSize.id === size.id
                return (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "border-[#EA3E28]" : "border-gray-300 group-hover:border-gray-500"
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 rounded-full bg-[#EA3E28]" />}
                      </span>
                      <div>
                        <span className="block text-sm font-medium text-gray-950">
                          {size.label}
                        </span>
                        <span className="block text-xs text-gray-500">{size.desc}</span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-gray-700 tabular-nums shrink-0">
                      {size.price > 0 ? `+KSh ${size.price}` : "Included"}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Side dish */}
          <div className="space-y-2 pt-2 border-t border-stone-200">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-bold text-gray-950">Side dish</h3>
              <span className="text-xs text-gray-500">Required · Choose 1</span>
            </div>

            <div className="border-t border-stone-200 divide-y divide-stone-200">
              {CHOICES_OF_SIDE.map((side) => {
                const isSelected = selectedSide.id === side.id
                return (
                  <button
                    key={side.id}
                    type="button"
                    onClick={() => setSelectedSide(side)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? "border-[#EA3E28]" : "border-gray-300 group-hover:border-gray-500"
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 rounded-full bg-[#EA3E28]" />}
                      </span>
                      <div>
                        <span className="block text-sm font-medium text-gray-950">
                          {side.label}
                        </span>
                        <span className="block text-xs text-gray-500">{side.desc}</span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-gray-700 tabular-nums shrink-0">
                      {side.price > 0 ? `+KSh ${side.price}` : "Included"}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Extras & sauces */}
          <div className="space-y-2 pt-2 border-t border-stone-200">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-bold text-gray-950">Extras &amp; sauces</h3>
              <span className="text-xs text-gray-500">Optional</span>
            </div>

            <div className="border-t border-stone-200 divide-y divide-stone-200">
              {PREP_CONDIMENTS.map((cond) => {
                const isChecked = selectedCondiments.includes(cond.id)
                return (
                  <button
                    key={cond.id}
                    type="button"
                    onClick={() => toggleCondiment(cond.id)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                          isChecked
                            ? "border-[#EA3E28] bg-[#EA3E28]"
                            : "border-gray-300 group-hover:border-gray-500"
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 text-white stroke-[3]" />}
                      </span>
                      <span className="text-sm text-gray-900">{cond.label}</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-600 tabular-nums shrink-0">
                      {cond.price > 0 ? `+KSh ${cond.price}` : "Free"}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 4. Drink pairing */}
          <div className="space-y-2.5 pt-2 border-t border-stone-200">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-bold text-gray-950">Add a drink</h3>
              <span className="text-xs text-gray-500">Optional</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BEVERAGES.map((drink) => {
                const isSelected = selectedDrink.id === drink.id
                return (
                  <button
                    key={drink.id}
                    type="button"
                    onClick={() => setSelectedDrink(drink)}
                    className={`p-2.5 rounded-xl border text-left transition-colors flex items-center gap-3 ${
                      isSelected
                        ? "border-[#EA3E28] bg-red-50/40 text-gray-950"
                        : "border-stone-200 hover:border-stone-400 text-gray-700"
                    }`}
                  >
                    {drink.image && (
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-200/80">
                        <Image
                          src={drink.image}
                          alt={drink.label}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold truncate">{drink.label}</span>
                      <span className="block text-[11px] text-gray-500 mt-0.5 tabular-nums">
                        {drink.price > 0 ? `+KSh ${drink.price}` : "No charge"}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 5. Kitchen note */}
          <div className="space-y-2 pt-2 border-t border-stone-200">
            <label htmlFor="item-note" className="block text-sm font-bold text-gray-950">
              Note for the kitchen <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="item-note"
              rows={2}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Any allergy or prep preference..."
              className="w-full bg-[#FCF9F2] border border-stone-300 rounded-lg p-3 text-sm text-gray-950 placeholder:text-gray-400 focus:border-gray-950 focus:bg-white focus:outline-none transition-colors resize-none"
            />
          </div>
        </div>

        {/* Clean Footer Action Bar */}
        <div className="px-4 sm:px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-stone-200 bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-stone-300 rounded-xl h-11 shrink-0 bg-[#FCF9F2]">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="w-10 h-11 flex items-center justify-center rounded-l-xl hover:bg-stone-200/70 transition-colors disabled:opacity-30"
              >
                <Minus className="w-3.5 h-3.5 text-gray-900" />
              </button>
              <span className="w-7 text-center font-bold text-gray-950 text-sm tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(qty + 1)}
                aria-label="Increase quantity"
                className="w-10 h-11 flex items-center justify-center rounded-r-xl hover:bg-stone-200/70 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-gray-900" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 min-w-0 h-11 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white font-semibold text-sm flex items-center justify-between gap-2 px-3 sm:px-5 transition-colors"
            >
              <span>Add to cart</span>
              <span className="tabular-nums">KSh {grandTotal.toLocaleString()}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
