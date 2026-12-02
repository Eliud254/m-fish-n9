"use client"

import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { CheckCircle, Loader2, AlertCircle } from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

async function submitRiderApplication(payload: Record<string, string | boolean>) {
  const urls = Array.from(
    new Set([
      `${API_BASE_URL}/riders/apply/`,
      "http://127.0.0.1:8000/api/riders/apply/",
      "http://localhost:8000/api/riders/apply/",
    ])
  )

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      return res
    } catch {
      // try next url
    }
  }
  return null
}

const inputCls =
  "w-full h-11 px-3.5 rounded-lg bg-white border border-gray-300 text-sm text-gray-950 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none transition-colors"
const labelCls = "block text-sm font-medium text-gray-800 mb-1.5"

const STEPS = [
  { id: 1, title: "Personal" },
  { id: 2, title: "Location" },
  { id: 3, title: "Vehicle" },
  { id: 4, title: "Payouts" },
]

const PILLARS = [
  {
    title: "Work the hours that fit",
    desc: "Go online for midday lunch orders, evening dinners, or weekends. You control when your shift starts and finishes.",
  },
  {
    title: "Weekly payouts you can follow",
    desc: "Every completed drop is logged in your rider account and settled weekly to your mobile money wallet or bank.",
  },
  {
    title: "Packed and sealed at pickup",
    desc: "Kitchens seal boxes right before dispatch calls you in, so you spend your shift on the road instead of waiting in lobbies.",
  },
]

const QUICK_NOTES = [
  {
    q: "What can I ride with?",
    a: "Motorcycles, cars, electric scooters, bicycles, or on-foot delivery depending on your neighborhood.",
  },
  {
    q: "How long does review take?",
    a: "Most rider applications are checked within 24 to 48 hours once your ID and license details are submitted.",
  },
  {
    q: "Do I need my own delivery bag?",
    a: "No. If you do not already own a food-grade insulated bag, our team issues an M-Fish thermal kit after approval.",
  },
]

export function RidersClient() {
  const formRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(1)

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#apply") {
      const timer = setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 80)
      return () => clearTimeout(timer)
    }
  }, [])

  // Step 1: Personal & Account
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [nationalId, setNationalId] = useState("")
  const [password, setPassword] = useState("")
  const [showPwd, setShowPwd] = useState(false)

  // Step 2: Address & Schedule
  const [streetAddress, setStreetAddress] = useState("")
  const [city, setCity] = useState("")
  const [postalCode, setPostalCode] = useState("")
  const [deliveryZone, setDeliveryZone] = useState("")
  const [availability, setAvailability] = useState("Flexible — all shifts")

  // Step 3: Vehicle & Licensing
  const [vehicleType, setVehicleType] = useState("Motorcycle")
  const [vehicleMakeModel, setVehicleMakeModel] = useState("")
  const [vehicleYear, setVehicleYear] = useState("")
  const [vehicleColor, setVehicleColor] = useState("")
  const [plateNumber, setPlateNumber] = useState("")
  const [licenseNumber, setLicenseNumber] = useState("")
  const [licenseExpiry, setLicenseExpiry] = useState("")
  const [insuranceProvider, setInsuranceProvider] = useState("")

  // Step 4: Payouts, Emergency Contact & Agreements
  const [payoutMethod, setPayoutMethod] = useState("Mobile Money")
  const [payoutAccount, setPayoutAccount] = useState("")
  const [emergencyContactName, setEmergencyContactName] = useState("")
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("")
  const [hasThermalBag, setHasThermalBag] = useState(false)
  const [backgroundCheckConsent, setBackgroundCheckConsent] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const isMotorized =
    vehicleType === "Motorcycle" ||
    vehicleType === "Car" ||
    vehicleType === "Electric Scooter"

  const requiresLicenseAndPlate =
    vehicleType === "Motorcycle" || vehicleType === "Car"

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const validateCurrentStep = (): boolean => {
    setError("")

    if (step === 1) {
      if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim()) {
        setError("Please fill in your name, email address, and mobile phone number.")
        return false
      }
      if (!dateOfBirth || !nationalId.trim()) {
        setError("Date of birth and national ID or passport number are required.")
        return false
      }
      const dob = new Date(dateOfBirth)
      const now = new Date()
      let age = now.getFullYear() - dob.getFullYear()
      const mDiff = now.getMonth() - dob.getMonth()
      if (mDiff < 0 || (mDiff === 0 && now.getDate() < dob.getDate())) age -= 1
      if (Number.isNaN(age) || age < 18) {
        setError("You must be at least 18 years old to register as a rider.")
        return false
      }
      if (password.length < 6) {
        setError("Account password must be at least 6 characters.")
        return false
      }
    }

    if (step === 2) {
      if (!streetAddress.trim() || !city.trim()) {
        setError("Street address and city are required.")
        return false
      }
    }

    if (step === 3) {
      if (requiresLicenseAndPlate && (!plateNumber.trim() || !licenseNumber.trim() || !licenseExpiry)) {
        setError("License plate number, license number, and expiry date are required for motorcycles and cars.")
        return false
      }
    }

    return true
  }

  const handleNext = () => {
    if (validateCurrentStep()) {
      setStep((s) => Math.min(4, s + 1))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (step < 4) {
      handleNext()
      return
    }
    setError("")

    if (!payoutAccount.trim() || !emergencyContactName.trim() || !emergencyContactPhone.trim()) {
      setError("Please fill in your payout account and emergency contact details.")
      return
    }
    if (!backgroundCheckConsent || !termsAccepted) {
      setError("Please confirm eligibility, background screening, and the rider partner agreement.")
      return
    }

    setLoading(true)
    try {
      const res = await submitRiderApplication({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        email: email.trim(),
        phone: phone.trim(),
        date_of_birth: dateOfBirth,
        national_id: nationalId.trim(),
        password,
        street_address: streetAddress.trim(),
        city: city.trim(),
        postal_code: postalCode.trim(),
        delivery_zone: deliveryZone.trim() || city.trim(),
        availability,
        vehicle_type: vehicleType,
        vehicle_make_model: vehicleMakeModel.trim(),
        vehicle_year: vehicleYear.trim(),
        vehicle_color: vehicleColor.trim(),
        plate_number: plateNumber.trim(),
        license_number: licenseNumber.trim(),
        license_expiry: licenseExpiry,
        insurance_provider: insuranceProvider.trim(),
        payout_method: payoutMethod,
        payout_account: payoutAccount.trim(),
        emergency_contact_name: emergencyContactName.trim(),
        emergency_contact_phone: emergencyContactPhone.trim(),
        has_thermal_bag: hasThermalBag,
        background_check_consent: backgroundCheckConsent,
        terms_accepted: termsAccepted,
      })

      if (!res) {
        throw new Error("Unable to reach server. Please ensure the backend is running.")
      }

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || data.detail || "Could not submit your application.")
      }

      setSubmitted(true)
      scrollToForm()
    } catch (err: any) {
      setError(err?.message || "Could not submit your application. Please try again.")
      scrollToForm()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* ─── Hero ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#FCF9F2] py-12 sm:py-20 px-4 md:px-8">
        <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-5xl font-black text-gray-950 tracking-[-0.025em] leading-[1.06]">
              Deliver hot meals on your own schedule.
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl">
              Partner with M-Fish to carry freshly cooked fish dishes from our kitchens to customers nearby. Work the hours that suit your week and receive dependable weekly payouts.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={scrollToForm}
                className="px-6 py-3 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
              >
                Apply to ride
              </button>
              <Link
                href="/riders/how-it-works#story"
                className="px-6 py-3 rounded-xl bg-white border border-stone-300 hover:border-gray-900 text-gray-900 text-sm font-semibold transition-colors"
              >
                How it works
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative w-full h-[280px] sm:h-[380px] rounded-2xl overflow-hidden bg-stone-200 border border-stone-200/90">
              <Image
                src="/hero.png"
                alt="M-Fish delivery rider with insulated bag"
                fill
                priority
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Editorial Strip (No generic icon boxes) ──────────────────────── */}
      <section className="bg-white border-y border-stone-200/80 py-14 sm:py-16 px-4 md:px-8">
        <div className="max-w-[1160px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight">
              Why riders stay with M-Fish
            </h2>
            <Link
              href="/riders/how-it-works#story"
              className="text-sm font-semibold text-[#EA3E28] hover:underline"
            >
              Read the rider story
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {PILLARS.map((item) => (
              <div key={item.title} className="border-t-2 border-gray-950 pt-4 space-y-2">
                <h3 className="text-base font-bold text-gray-950">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Rider Application Section (#apply) ───────────────────────────── */}
      <section
        id="apply"
        ref={formRef}
        className="bg-[#F5EFE6] py-14 sm:py-20 px-4 md:px-8 scroll-mt-20"
      >
        <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Plain spoken context + simple hairline notes */}
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-3">
              <h2 className="text-3xl font-black text-gray-950 tracking-tight">
                Rider application
              </h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Complete the four short sections here so we can verify your ID, vehicle, and payout details. Have a valid ID and your phone handy.
              </p>
            </div>

            <div className="border-t border-stone-300/80 divide-y divide-stone-300/80">
              {QUICK_NOTES.map((item) => (
                <div key={item.q} className="py-4">
                  <h3 className="text-sm font-bold text-gray-950 mb-1">{item.q}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-600">
              Want to see what a typical shift looks like first?{" "}
              <Link
                href="/riders/how-it-works#story"
                className="font-semibold text-gray-950 underline hover:text-[#EA3E28]"
              >
                See how riding works
              </Link>
              .
            </p>
          </div>

          {/* Right: Compact 4-Step Application Card */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs p-6 sm:p-8">
              {submitted ? (
                <div className="py-8 text-center space-y-5">
                  <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-6 h-6 text-[#EA3E28]" strokeWidth={2} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-gray-950">
                      Application received
                    </h3>
                    <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                      Thank you, {firstName}. We have logged your rider profile for <span className="font-semibold text-gray-900">{deliveryZone || city}</span> and will reach out on <span className="font-semibold text-gray-900">{phone}</span> once verified.
                    </p>
                  </div>

                  <div className="max-w-md mx-auto text-left bg-[#FCF9F2] border border-stone-200/80 rounded-xl p-4 space-y-2 text-xs text-gray-700">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Applicant</span>
                      <span className="font-semibold text-gray-950">{firstName} {lastName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Vehicle</span>
                      <span className="font-semibold text-gray-950">
                        {vehicleType}{plateNumber ? ` (${plateNumber.toUpperCase()})` : ""}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Availability</span>
                      <span className="font-semibold text-gray-950">{availability}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Payout method</span>
                      <span className="font-semibold text-gray-950">{payoutMethod}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href="/"
                      className="px-5 py-2.5 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors"
                    >
                      Return home
                    </Link>
                    <Link
                      href="/login"
                      className="px-5 py-2.5 rounded-xl border border-gray-300 hover:border-gray-900 text-gray-800 text-sm font-semibold transition-colors"
                    >
                      Sign in
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  {/* Step Header & Clean Progress Tabs */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <h3 className="text-lg font-bold text-gray-950">
                        Apply as a rider
                      </h3>
                      <span className="text-xs font-medium text-gray-500">
                        Step {step} of 4
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {STEPS.map((item) => {
                        const isActive = item.id === step
                        const isDone = item.id < step
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              if (item.id < step) {
                                setError("")
                                setStep(item.id)
                              }
                            }}
                            disabled={item.id > step}
                            className={`text-left pb-2 border-b-2 transition-colors ${
                              isActive
                                ? "border-[#EA3E28] text-gray-950"
                                : isDone
                                ? "border-gray-900 text-gray-700 cursor-pointer"
                                : "border-stone-200 text-gray-400 cursor-default"
                            }`}
                          >
                            <span className="block text-xs font-semibold truncate">
                              {item.id}. {item.title}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {error && (
                    <div className="mb-5 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#EA3E28]" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* STEP 1: Personal & Account */}
                    {step === 1 && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="rider-first-name" className={labelCls}>
                              First name
                            </label>
                            <input
                              id="rider-first-name"
                              type="text"
                              autoComplete="given-name"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              placeholder="First name"
                              required
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label htmlFor="rider-last-name" className={labelCls}>
                              Last name
                            </label>
                            <input
                              id="rider-last-name"
                              type="text"
                              autoComplete="family-name"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              placeholder="Last name"
                              required
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="rider-email" className={labelCls}>
                              Email address
                            </label>
                            <input
                              id="rider-email"
                              type="email"
                              autoComplete="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="you@example.com"
                              required
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label htmlFor="rider-phone" className={labelCls}>
                              Mobile phone number
                            </label>
                            <input
                              id="rider-phone"
                              type="tel"
                              autoComplete="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="+1 555 010 2345"
                              required
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="rider-dob" className={labelCls}>
                              Date of birth
                            </label>
                            <input
                              id="rider-dob"
                              type="date"
                              value={dateOfBirth}
                              onChange={(e) => setDateOfBirth(e.target.value)}
                              required
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label htmlFor="rider-id" className={labelCls}>
                              National ID or passport number
                            </label>
                            <input
                              id="rider-id"
                              type="text"
                              value={nationalId}
                              onChange={(e) => setNationalId(e.target.value)}
                              placeholder="Government ID number"
                              required
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="rider-password" className={labelCls}>
                            Account password
                          </label>
                          <div className="relative">
                            <input
                              id="rider-password"
                              type={showPwd ? "text" : "password"}
                              autoComplete="new-password"
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Minimum 6 characters"
                              required
                              className={`${inputCls} pr-16`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPwd((v) => !v)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
                            >
                              {showPwd ? "Hide" : "Show"}
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                    {/* STEP 2: Address & Schedule */}
                    {step === 2 && (
                      <>
                        <div>
                          <label htmlFor="rider-street" className={labelCls}>
                            Street address
                          </label>
                          <input
                            id="rider-street"
                            type="text"
                            autoComplete="street-address"
                            value={streetAddress}
                            onChange={(e) => setStreetAddress(e.target.value)}
                            placeholder="House / apartment and street name"
                            required
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="rider-city" className={labelCls}>
                              City or town
                            </label>
                            <input
                              id="rider-city"
                              type="text"
                              autoComplete="address-level2"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              placeholder="Your city"
                              required
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label htmlFor="rider-postal" className={labelCls}>
                              Postal / ZIP code <span className="text-gray-400 font-normal">(optional)</span>
                            </label>
                            <input
                              id="rider-postal"
                              type="text"
                              autoComplete="postal-code"
                              value={postalCode}
                              onChange={(e) => setPostalCode(e.target.value)}
                              placeholder="e.g. 00100"
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="rider-zone" className={labelCls}>
                              Preferred delivery area
                            </label>
                            <input
                              id="rider-zone"
                              type="text"
                              value={deliveryZone}
                              onChange={(e) => setDeliveryZone(e.target.value)}
                              placeholder="Neighborhood you know best"
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label htmlFor="rider-availability" className={labelCls}>
                              Preferred schedule
                            </label>
                            <select
                              id="rider-availability"
                              value={availability}
                              onChange={(e) => setAvailability(e.target.value)}
                              className={inputCls}
                            >
                              <option value="Flexible — all shifts">Flexible (all shifts)</option>
                              <option value="Weekday lunch rush (11am–3pm)">Weekday lunch rush (11am–3pm)</option>
                              <option value="Evening & dinner rush (5pm–10pm)">Evening &amp; dinner rush (5pm–10pm)</option>
                              <option value="Weekends only">Weekends only</option>
                              <option value="Full-time daily">Full-time daily</option>
                            </select>
                          </div>
                        </div>
                      </>
                    )}

                    {/* STEP 3: Vehicle & Licensing */}
                    {step === 3 && (
                      <>
                        <div>
                          <label htmlFor="rider-vehicle" className={labelCls}>
                            How will you deliver?
                          </label>
                          <select
                            id="rider-vehicle"
                            value={vehicleType}
                            onChange={(e) => setVehicleType(e.target.value)}
                            className={inputCls}
                          >
                            <option value="Motorcycle">Motorcycle</option>
                            <option value="Car">Car</option>
                            <option value="Electric Scooter">Electric Scooter</option>
                            <option value="Bicycle">Bicycle</option>
                            <option value="On Foot">On Foot</option>
                          </select>
                        </div>

                        {isMotorized ? (
                          <>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                              <div>
                                <label htmlFor="rider-make" className={labelCls}>
                                  Make &amp; model
                                </label>
                                <input
                                  id="rider-make"
                                  type="text"
                                  value={vehicleMakeModel}
                                  onChange={(e) => setVehicleMakeModel(e.target.value)}
                                  placeholder="e.g. Honda PCX"
                                  className={inputCls}
                                />
                              </div>

                              <div>
                                <label htmlFor="rider-year" className={labelCls}>
                                  Year
                                </label>
                                <input
                                  id="rider-year"
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={4}
                                  value={vehicleYear}
                                  onChange={(e) => setVehicleYear(e.target.value)}
                                  placeholder="e.g. 2022"
                                  className={inputCls}
                                />
                              </div>

                              <div>
                                <label htmlFor="rider-color" className={labelCls}>
                                  Color
                                </label>
                                <input
                                  id="rider-color"
                                  type="text"
                                  value={vehicleColor}
                                  onChange={(e) => setVehicleColor(e.target.value)}
                                  placeholder="e.g. Black"
                                  className={inputCls}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label htmlFor="rider-plate" className={labelCls}>
                                  License plate number {!requiresLicenseAndPlate && <span className="text-gray-400 font-normal">(optional)</span>}
                                </label>
                                <input
                                  id="rider-plate"
                                  type="text"
                                  value={plateNumber}
                                  onChange={(e) => setPlateNumber(e.target.value)}
                                  placeholder="Registration plate"
                                  required={requiresLicenseAndPlate}
                                  className={inputCls}
                                />
                              </div>

                              <div>
                                <label htmlFor="rider-license" className={labelCls}>
                                  Driver&apos;s / rider license number {!requiresLicenseAndPlate && <span className="text-gray-400 font-normal">(optional)</span>}
                                </label>
                                <input
                                  id="rider-license"
                                  type="text"
                                  value={licenseNumber}
                                  onChange={(e) => setLicenseNumber(e.target.value)}
                                  placeholder="License number"
                                  required={requiresLicenseAndPlate}
                                  className={inputCls}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label htmlFor="rider-license-expiry" className={labelCls}>
                                  License expiry date {!requiresLicenseAndPlate && <span className="text-gray-400 font-normal">(optional)</span>}
                                </label>
                                <input
                                  id="rider-license-expiry"
                                  type="date"
                                  value={licenseExpiry}
                                  onChange={(e) => setLicenseExpiry(e.target.value)}
                                  required={requiresLicenseAndPlate}
                                  className={inputCls}
                                />
                              </div>

                              <div>
                                <label htmlFor="rider-insurance" className={labelCls}>
                                  Insurance provider <span className="text-gray-400 font-normal">(optional)</span>
                                </label>
                                <input
                                  id="rider-insurance"
                                  type="text"
                                  value={insuranceProvider}
                                  onChange={(e) => setInsuranceProvider(e.target.value)}
                                  placeholder="Policy provider"
                                  className={inputCls}
                                />
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="rounded-xl bg-[#FCF9F2] border border-stone-200/80 p-4 text-sm text-gray-600 leading-relaxed">
                            No license plate or motor vehicle insurance is needed for {vehicleType.toLowerCase()} deliveries. Continue to set up your payout details.
                          </div>
                        )}
                      </>
                    )}

                    {/* STEP 4: Payouts, Emergency Contact & Consents */}
                    {step === 4 && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="rider-payout-method" className={labelCls}>
                              Payout method
                            </label>
                            <select
                              id="rider-payout-method"
                              value={payoutMethod}
                              onChange={(e) => setPayoutMethod(e.target.value)}
                              className={inputCls}
                            >
                              <option value="Mobile Money">Mobile Money</option>
                              <option value="Bank Transfer">Bank Transfer</option>
                              <option value="Weekly Direct Deposit">Weekly Direct Deposit</option>
                            </select>
                          </div>

                          <div>
                            <label htmlFor="rider-payout-account" className={labelCls}>
                              Payout mobile number or account
                            </label>
                            <input
                              id="rider-payout-account"
                              type="text"
                              value={payoutAccount}
                              onChange={(e) => setPayoutAccount(e.target.value)}
                              placeholder="Where earnings should be sent"
                              required
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="rider-em-name" className={labelCls}>
                              Emergency contact name
                            </label>
                            <input
                              id="rider-em-name"
                              type="text"
                              value={emergencyContactName}
                              onChange={(e) => setEmergencyContactName(e.target.value)}
                              placeholder="Full name"
                              required
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label htmlFor="rider-em-phone" className={labelCls}>
                              Emergency contact phone
                            </label>
                            <input
                              id="rider-em-phone"
                              type="tel"
                              value={emergencyContactPhone}
                              onChange={(e) => setEmergencyContactPhone(e.target.value)}
                              placeholder="Reachable phone number"
                              required
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="pt-2 space-y-3">
                          <label className="flex items-start gap-3 text-sm text-gray-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={hasThermalBag}
                              onChange={(e) => setHasThermalBag(e.target.checked)}
                              className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-[#EA3E28]"
                            />
                            <span>
                              I already own a food-grade insulated thermal delivery bag.
                            </span>
                          </label>

                          <label className="flex items-start gap-3 text-sm text-gray-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={backgroundCheckConsent}
                              onChange={(e) => setBackgroundCheckConsent(e.target.checked)}
                              required
                              className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-[#EA3E28]"
                            />
                            <span>
                              I confirm that I am at least 18 years old and consent to identity, license, and background verification.
                            </span>
                          </label>

                          <label className="flex items-start gap-3 text-sm text-gray-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={termsAccepted}
                              onChange={(e) => setTermsAccepted(e.target.checked)}
                              required
                              className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-[#EA3E28]"
                            />
                            <span>
                              I agree to the M-Fish Independent Rider Partner Agreement and Privacy Policy.
                            </span>
                          </label>
                        </div>
                      </>
                    )}

                    {/* Navigation Buttons */}
                    <div className="pt-3 flex items-center justify-between gap-3">
                      {step > 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setError("")
                            setStep((s) => Math.max(1, s - 1))
                          }}
                          className="h-11 px-5 rounded-xl border border-gray-300 hover:border-gray-900 text-gray-800 text-sm font-semibold transition-colors"
                        >
                          Back
                        </button>
                      ) : (
                        <span className="text-xs text-gray-500">
                          Already registered?{" "}
                          <Link href="/login" className="text-gray-900 font-semibold hover:text-[#EA3E28]">
                            Sign in
                          </Link>
                        </span>
                      )}

                      {step < 4 ? (
                        <button
                          type="button"
                          onClick={handleNext}
                          className="h-11 px-6 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] text-white text-sm font-semibold transition-colors ml-auto"
                        >
                          Continue
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={loading}
                          className="h-11 px-7 rounded-xl bg-[#EA3E28] hover:bg-[#d3331f] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ml-auto"
                        >
                          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                          <span>{loading ? "Submitting..." : "Submit application"}</span>
                        </button>
                      )}
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
