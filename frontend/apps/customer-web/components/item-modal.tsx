"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { X, GlassWater, Plus, Minus } from "lucide-react"

const BRAND = "#EA3E28"

export const PREP_STYLES = [
  { id: "wet", label: "Wet Fry", desc: "Simmered in a rich, flavorful tomato, onion, and herb gravy." },
  { id: "dry", label: "Dry Fry", desc: "Crispy fried and tossed with spiced onions and coriander." },
  { id: "grilled", label: "Grilled", desc: "Marinated in lemon herbs and grilled over open flames." },
  { id: "fresh", label: "Fresh / Uncooked", desc: "Cleaned, scaled, and packaged fresh for your own cooking." },
]

export const DRINKS = [
  { id: "d1", name: "Soda (500ml)", price: 100, desc: "Coca-Cola, Fanta, Sprite or Stoney.", category: "Soft Drinks", image: "/coastal_rice.jpg" },
  { id: "d2", name: "Minute Maid Juice (500ml)", price: 150, desc: "Pulpy Orange, Mango or Apple.", category: "Soft Drinks", image: "/coastal_rice.jpg" },
  { id: "d3", name: "Predator Energy Drink", price: 150, desc: "Refreshing energy boost.", category: "Soft Drinks", image: "/coastal_rice.jpg" },
  { id: "d5", name: "Fresh Passion Juice", price: 200, desc: "100% natural cold-pressed passion fruit juice.", category: "Fresh Juices", image: "/coastal_rice.jpg" },
  { id: "d6", name: "Fresh Mango Juice", price: 200, desc: "Rich and thick natural mango blend.", category: "Fresh Juices", image: "/coastal_rice.jpg" },
  { id: "d7", name: "Pineapple Mint Smoothie", price: 250, desc: "Fresh pineapple blended with mint leaves & ice.", category: "Fresh Juices", image: "/coastal_rice.jpg" },
  { id: "d9", name: "Still Water (500ml)", price: 60, desc: "Purified natural spring water.", category: "Water & Hot", image: "/coastal_rice.jpg" },
  { id: "d10", name: "Sparkling Water (500ml)", price: 120, desc: "Crisp carbonated mineral water.", category: "Water & Hot", image: "/coastal_rice.jpg" },
  { id: "d11", name: "Traditional Spiced Tea (Masala)", price: 150, desc: "Hot brewed milk tea infused with cardamom and ginger.", category: "Water & Hot", image: "/coastal_rice.jpg" },
]

export const DRINK_CATS = [
  { id: "all", label: "All Drinks", drinks: ["d1", "d2", "d3", "d5", "d6", "d7", "d9", "d10", "d11"] },
  { id: "soft", label: "Soft Drinks", drinks: ["d1", "d2", "d3"] },
  { id: "fresh", label: "Fresh Juices", drinks: ["d5", "d6", "d7"] },
  { id: "water", label: "Water & Hot", drinks: ["d9", "d10", "d11"] },
]

export function DrinksPicker({
  drinkQtys,
  setDrinkQty
}: {
  drinkQtys: Record<string, number>
  setDrinkQty: (id: string, val: number) => void
}) {
  const [activeTab, setActiveTab] = useState("all")

  const currentCat = DRINK_CATS.find(c => c.id === activeTab) || DRINK_CATS[0]
  const catDrinks = activeTab === "all"
    ? DRINKS
    : DRINKS.filter(d => currentCat.drinks.includes(d.id))

  return (
    <div className="px-5 py-4 border-b border-gray-100 bg-[#FAF9F7]">
      <div className="flex items-center gap-2 mb-3">
        <GlassWater className="w-4 h-4 shrink-0" style={{ color: BRAND }} />
        <p className="font-black text-gray-900 text-sm">Add drinks to your order</p>
        <span className="ml-1 text-[11px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Optional</span>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-1 mb-4">
        {DRINK_CATS.map(cat => {
          const count = cat.drinks.reduce((s, id) => s + (drinkQtys[id] ?? 0), 0)
          const isActive = activeTab === cat.id
          return (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className="relative shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-150"
              style={isActive ? { background: BRAND, color: "#fff" } : { background: "#f3f4f6", color: "#374151" }}
            >
              <span>{cat.label}</span>
              {count > 0 && (
                <span
                  className="absolute -top-1.5 -right-1 w-4 h-4 rounded-full text-[9px] font-black flex items-center justify-center shadow"
                  style={{ background: isActive ? "#fff" : BRAND, color: isActive ? BRAND : "#fff" }}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Drink cards */}
      <div className="flex flex-col gap-2">
        {catDrinks.map(drink => {
          const dqty = drinkQtys[drink.id] ?? 0
          const isAdded = dqty > 0
          return (
            <div
              key={drink.id}
              className="flex items-center gap-3 rounded-2xl border-2 p-3 transition-all duration-200"
              style={
                isAdded
                  ? { borderColor: BRAND, background: "#FFF8F7" }
                  : { borderColor: "#f3f4f6", background: "#fafafa" }
              }
            >
              {/* Drink Icon */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: isAdded ? "#FFF2F0" : "#f3f4f6" }}
              >
                <GlassWater className="w-6 h-6" style={{ color: BRAND }} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-extrabold text-gray-900 leading-tight">{drink.name}</p>
                <p className="text-[11px] text-gray-400 mt-0.5 leading-tight">{drink.desc}</p>
                <p className="text-sm font-black mt-1" style={{ color: BRAND }}>KSh {drink.price}</p>
              </div>

              {/* Qty stepper */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setDrinkQty(drink.id, dqty - 1)}
                  disabled={dqty === 0}
                  className="w-8 h-8 flex items-center justify-center rounded-full border-2 transition-all duration-150 disabled:opacity-25 disabled:cursor-not-allowed"
                  style={
                    dqty > 0
                      ? { borderColor: BRAND, color: BRAND, background: "#FFF2F0" }
                      : { borderColor: "#e5e7eb", color: "#9ca3af", background: "#fff" }
                  }
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                <span
                  className="w-7 text-center text-sm font-black"
                  style={{ color: dqty > 0 ? BRAND : "#d1d5db" }}
                >
                  {dqty}
                </span>

                <button
                  onClick={() => setDrinkQty(drink.id, dqty + 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-full text-white transition-all duration-150 hover:opacity-90 active:scale-95"
                  style={{ background: BRAND }}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ItemModal({ item, onClose, onAdd }: {
  item: any
  onClose: () => void
  onAdd: (qty: number, drinks: Array<{ id: string; name: string; price: number; qty: number; image: string }>, prepStyle: string) => void
}) {
  const [qty, setQty] = useState(1)
  const [selectedPrep, setSelectedPrep] = useState(PREP_STYLES[0].label)
  const [drinkQtys, setDrinkQtys] = useState<Record<string, number>>(() =>
    Object.fromEntries(DRINKS.map(d => [d.id, 0]))
  )

  const setDrinkQty = (id: string, val: number) =>
    setDrinkQtys(prev => ({ ...prev, [id]: Math.max(0, val) }))

  const selectedDrinks = DRINKS.filter(d => drinkQtys[d.id] > 0).map(d => ({ ...d, qty: drinkQtys[d.id] }))
  const totalDrinkQty = selectedDrinks.reduce((s, d) => s + d.qty, 0)
  const drinkTotal = selectedDrinks.reduce((s, d) => s + d.price * d.qty, 0)
  const basePrice = Number(item.priceValue ?? item.price) || 0
  const grandTotal = basePrice * qty + drinkTotal

  useEffect(() => {
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "auto" }
  }, [])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero image */}
        <div className="relative w-full h-44 sm:h-52 shrink-0">
          <Image src={item.image || "/fish_ugali.jpg"} alt={item.label || item.name} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          {item.tag && (
            <span className="absolute top-3 left-3 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow" style={{ background: BRAND }}>
              {item.tag}
            </span>
          )}
          <div className="absolute bottom-0 left-0 right-0 px-5 pb-4">
            <h2 className="text-lg font-black text-white leading-tight drop-shadow">{item.label || item.name}</h2>
            <p className="text-base font-bold mt-0.5 text-white/90">
              {typeof item.price === "string" && item.price.startsWith("KSh") ? item.price : `KSh ${basePrice.toLocaleString()}`}
            </p>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1">
          {/* Description */}
          <div className="px-5 pt-4 pb-3 border-b border-gray-100">
            <p className="text-sm text-gray-500 leading-relaxed">{item.desc || item.description || "Freshly cooked fish dish prepared to order."}</p>
          </div>

          {/* Preparation Style */}
          <div className="px-5 pt-5 pb-2 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-black text-gray-900 text-sm">Preparation Style</h3>
              <span className="text-[10px] font-bold tracking-wider text-[#EA3E28] bg-[#FFF2F0] px-2 py-0.5 rounded-sm uppercase">Required</span>
            </div>
            <div className="space-y-2">
              {PREP_STYLES.map(prep => (
                <label
                  key={prep.id}
                  onClick={() => setSelectedPrep(prep.label)}
                  className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedPrep === prep.label ? 'border-[#EA3E28] bg-[#FFF8F7]' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                >
                  <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selectedPrep === prep.label ? 'border-[#EA3E28]' : 'border-gray-300'}`}>
                    {selectedPrep === prep.label && <div className="w-2.5 h-2.5 rounded-full bg-[#EA3E28]" />}
                  </div>
                  <div>
                    <p className={`text-sm font-extrabold ${selectedPrep === prep.label ? 'text-[#EA3E28]' : 'text-gray-900'}`}>{prep.label}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5">{prep.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Drinks picker */}
          <DrinksPicker drinkQtys={drinkQtys} setDrinkQty={setDrinkQty} />
        </div>

        {/* Selected drinks summary strip */}
        {selectedDrinks.length > 0 && (
          <div className="px-4 py-2.5 border-t shrink-0" style={{ background: "#FFF2F0", borderColor: "#FDDAD6" }}>
            <div className="flex items-start gap-2">
              <GlassWater className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: BRAND }} />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black text-gray-700 mb-1.5">Your drinks ({totalDrinkQty})</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDrinks.map(d => (
                    <span
                      key={d.id}
                      className="inline-flex items-center gap-1 bg-white rounded-full px-2.5 py-1 text-[11px] font-semibold text-gray-800 border shadow-sm"
                      style={{ borderColor: "#FDDAD6" }}
                    >
                      {d.name} ×{d.qty}
                      <button
                        onClick={() => setDrinkQty(d.id, 0)}
                        className="ml-0.5 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <span className="text-xs font-black shrink-0 mt-0.5" style={{ color: BRAND }}>+KSh {drinkTotal.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-3">
            {/* Qty selector */}
            <div className="flex items-center bg-gray-100 rounded-full h-11 shrink-0">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                className="w-11 h-11 flex items-center justify-center rounded-l-full hover:bg-gray-200 transition-colors disabled:opacity-30"
              >
                <Minus className="w-4 h-4 text-gray-900" />
              </button>
              <span className="w-6 text-center font-black text-gray-900 text-sm">{qty}</span>
              <button
                onClick={() => setQty(qty + 1)}
                className="w-11 h-11 flex items-center justify-center rounded-r-full hover:bg-gray-200 transition-colors"
              >
                <Plus className="w-4 h-4 text-gray-900" />
              </button>
            </div>

            {/* CTA */}
            <button
              onClick={() => onAdd(qty, selectedDrinks, selectedPrep)}
              className="flex-1 h-11 rounded-full flex items-center justify-between px-5 text-white font-extrabold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md"
              style={{ background: BRAND }}
            >
              <span>
                Add to cart
                {totalDrinkQty > 0 && (
                  <span className="ml-1 text-white/75 font-semibold text-[11px]">
                    + {totalDrinkQty} drink{totalDrinkQty > 1 ? "s" : ""}
                  </span>
                )}
              </span>
              <span className="tabular-nums">KSh {grandTotal.toLocaleString()}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
