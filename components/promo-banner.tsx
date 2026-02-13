"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function PromoBanner() {
    return (
        <section className="w-full">
            <Link href="/menu" className="block relative group overflow-hidden">
                <div className="relative w-full aspect-[21/8] md:aspect-[21/7] bg-red-600">
                    {/* Background image */}
                    <Image
                        src="/mfish-delivery-bag.jpg"
                        alt="m-FISH Click & Crunch Promotion"
                        fill
                        className="object-cover"
                        priority
                    />

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-red-700/90 via-red-600/70 to-transparent" />

                    {/* Content overlay */}
                    <div className="absolute inset-0 flex items-center">
                        <div className="max-w-[1200px] mx-auto px-4 md:px-6 w-full flex items-center justify-between">
                            {/* Left text */}
                            <div>
                                <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white uppercase leading-[0.9] tracking-tight">
                                    Fresh<br />
                                    <span className="text-yellow-300">&amp; Crispy</span>
                                </h2>
                            </div>

                            {/* Right CTA */}
                            <div className="flex flex-col items-end gap-3">
                                <Button className="bg-red-700 hover:bg-red-800 text-white font-extrabold text-sm md:text-base px-6 md:px-8 py-3 md:py-4 rounded-md uppercase tracking-wide shadow-lg border-2 border-white">
                                    ORDER NOW
                                </Button>
                                <div className="flex items-center gap-2">
                                    <div className="relative w-8 h-8 md:w-10 md:h-10">
                                        <Image src="/logo.png" alt="m-FISH" fill className="object-contain" />
                                    </div>
                                    <div className="text-white">
                                        <span className="text-xs md:text-sm font-black uppercase tracking-wider block leading-none">m-FISH</span>
                                        <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-white/80 block leading-none">DELIVERY</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </section>
    )
}
