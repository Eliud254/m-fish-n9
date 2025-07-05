"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MapPin, Search, Star, ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import { useState, useEffect } from "react"

export function Hero() {
  const [currentImage, setCurrentImage] = useState(0);
  
  const images = [
    {
      src: "/mfish-family-picnic.jpg",
      alt: "Family enjoying M-fish picnic",
      caption: "Experience the best tilapia dishes in Kenya with family and friends"
    },
    {
      src: "/mfish-box-1.jpg",
      alt: "M-fish crispy tilapia box",
      caption: "Crispy, golden tilapia fillets in our signature M-fish box"
    },
    {
      src: "/mfish-delivery-bag.jpg",
      alt: "M-fish delivery packaging",
      caption: "Fresh tilapia delivered to your door in eco-friendly packaging"
    }
  ];
  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 5000); // Change image every 5 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % images.length);
  };
  
  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <section className="relative min-h-[51.52vh] bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white overflow-hidden">
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0">
        <div className="absolute top-19 left-19 w-[28rem] h-[28rem] bg-white/5 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-19 right-19 w-[28rem] h-[28rem] bg-white/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/10"></div>
      </div>

      <div className="container relative z-10 px-9 py-14.88">
        <div className="grid lg:grid-cols-2 gap-14 items-center min-h-[49.23vh]">
          {/* Left Content - More Organized */}
          <div className="space-y-12 lg:pr-10">
            {/* Enhanced Badge - Centered on Mobile, Left on Desktop - Added top margin */}
            <div className="flex justify-center lg:justify-start mt-8">
              <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur-sm rounded-full px-8 py-4 text-base font-medium border border-white/20 shadow-xl">
                <Star className="h-6 w-6 text-yellow-300 fill-current" />
                <span className="tracking-wide">Kenya's #1 Tilapia Restaurant</span>
              </div>
            </div>

            {/* Main Headline - Better Spacing */}
            <div className="space-y-6 text-center lg:text-left">
              <h1 className="text-[2.7rem] lg:text-[5.2rem] font-black leading-tight tracking-tight">
                <span className="block">FREE DELIVERY</span>
                <span className="block text-[2rem] lg:text-[3.25rem] text-red-100 font-light tracking-wide">ON FIRST ORDER</span>
              </h1>
              <p className="text-[1.35rem] lg:text-[1.6rem] text-red-100 leading-relaxed max-w-md font-light mx-auto lg:mx-0 tracking-wide opacity-90">
                Fresh, crispy tilapia dishes delivered in 30 minutes across Kenya.
              </p>
            </div>

            {/* Search Bar - Improved Layout */}
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-2xl max-w-lg mx-auto lg:mx-0 border border-white/20 mb-8">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <MapPin className="absolute left-5 top-1/2 transform -translate-y-1/2 h-7 w-7 text-gray-400" />
                  <Input
                    placeholder="Enter delivery address"
                    className="pl-16 h-18 border-0 text-gray-900 text-lg font-medium bg-transparent focus:ring-0 placeholder:text-gray-500"
                  />
                </div>
                <Button className="bg-red-600 hover:bg-red-700 h-18 px-9 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <Search className="h-7 w-7 mr-2.5" />
                  Find
                </Button>
              </div>
            </div>

            {/* CTA Button - Red background with white text */}
            <div className="flex justify-center lg:justify-start mt-4 mb-10">
              <Button 
                className="bg-red-600 hover:bg-red-700 text-white h-18 px-16 rounded-full font-bold text-xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 border-0 tracking-wide"
                style={{ boxShadow: "0 10px 25px -5px rgba(220, 38, 38, 0.5)" }}
              >
                Order Now
              </Button>
            </div>
          </div>

          {/* Right Content - Image Slider */}
          <div className="relative flex justify-center lg:justify-end mt-6 lg:mt-0">
            <div className="relative overflow-hidden rounded-2xl shadow-2xl w-full lg:w-[110%] lg:-right-[5%]">
              {/* Image Slider */}
              <div className="relative h-[618px] w-full">
                {images.map((image, index) => (
                  <div 
                    key={index}
                    className={`absolute inset-0 transition-opacity duration-1000 ${
                      currentImage === index ? "opacity-100 z-10" : "opacity-0 z-0"
                    }`}
                  >
                    {/* Image Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent z-10"></div>
                    
                    {/* Slider Image */}
                    <Image
                      src={image.src}
                      alt={image.alt}
                      width={1200}
                      height={750}
                      className="w-full h-full object-cover object-center"
                      priority={index === 0}
                    />
                    
                    {/* Caption */}
                    <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/90 via-black/70 to-transparent z-10">
                      <p className="text-white text-[1.2rem] font-medium max-w-md tracking-wide">
                        {image.caption}
                      </p>
                    </div>
                  </div>
                ))}
                
                {/* Navigation Arrows */}
                <button 
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white rounded-full p-2 z-20 transition-all duration-300"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-8 w-8" />
                </button>
                <button 
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white rounded-full p-2 z-20 transition-all duration-300"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-8 w-8" />
                </button>
                
                {/* Indicator Dots */}
                <div className="absolute bottom-20 left-0 right-0 flex justify-center gap-2 z-20">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImage(index)}
                      className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                        currentImage === index ? "bg-white scale-125" : "bg-white/50"
                      }`}
                      aria-label={`Go to image ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
