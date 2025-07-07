"use client"

import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"
import { User } from "lucide-react"

export function AuthButtons({ isMobile = false }: { isMobile?: boolean }) {
  const socialProviders = [
    {
      name: "Google",
      logo: "/social/google.svg",
      bgColor: "bg-white",
      textColor: "text-gray-800",
      borderColor: "border-gray-200",
      hoverBg: "hover:bg-gray-50"
    },
    {
      name: "Facebook",
      logo: "/social/facebook.svg",
      bgColor: "bg-blue-600",
      textColor: "text-white",
      borderColor: "border-blue-700",
      hoverBg: "hover:bg-blue-700"
    },
    {
      name: "Apple",
      logo: "/social/apple.svg",
      bgColor: "bg-black",
      textColor: "text-white",
      borderColor: "border-black",
      hoverBg: "hover:bg-gray-900"
    }
  ]

  if (isMobile) {
    return (
      <div className="flex flex-col space-y-3 w-full">
        <div className="flex items-center justify-center space-x-3 mb-2">
          {socialProviders.map((provider) => (
            <Button
              key={provider.name}
              variant="outline"
              className={`flex-1 ${provider.bgColor} ${provider.textColor} ${provider.hoverBg} border ${provider.borderColor} shadow-sm h-11 px-2`}
            >
              <Image 
                src={provider.logo} 
                alt={`${provider.name} login`} 
                width={20} 
                height={20} 
                className="mr-2" 
              />
              {provider.name}
            </Button>
          ))}
        </div>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-2 bg-white text-gray-500">or</span>
          </div>
        </div>
        <Link href="/login" className="w-full">
          <Button variant="outline" className="w-full justify-center border-gray-200 hover:bg-gray-50">
            <User className="h-4 w-4 mr-2" />
            Login with Email
          </Button>
        </Link>
        <Link href="/register" className="w-full">
          <Button className="w-full justify-center bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white">
            Sign Up
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex items-center space-x-2">
      {socialProviders.map((provider) => (
        <Button
          key={provider.name}
          variant="outline"
          size="sm"
          className={`${provider.bgColor} ${provider.textColor} ${provider.hoverBg} border ${provider.borderColor} shadow-sm px-2 h-9`}
        >
          <Image 
            src={provider.logo} 
            alt={`${provider.name} login`} 
            width={18} 
            height={18} 
          />
        </Button>
      ))}
      <Link href="/login">
        <Button variant="ghost" className="text-gray-600 hover:text-red-600 hover:bg-red-50">
          Login
        </Button>
      </Link>
      <Link href="/register">
        <Button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white">
          Sign Up
        </Button>
      </Link>
    </div>
  )
} 