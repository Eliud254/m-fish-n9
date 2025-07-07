"use client"

import { useState } from "react"
import { 
  Menu, 
  Bell, 
  Search, 
  User, 
  ChevronDown, 
  Settings, 
  LogOut, 
  HelpCircle,
  Sun,
  Moon,
  MessageSquare
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

interface AdminHeaderProps {
  onMenuButtonClick: () => void
}

export function AdminHeader({ onMenuButtonClick }: AdminHeaderProps) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [isMessagesOpen, setIsMessagesOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  
  const notifications = [
    {
      id: 1,
      title: "New order received",
      description: "Order #12345 has been placed",
      time: "5 min ago",
      isRead: false,
    },
    {
      id: 2,
      title: "Payment successful",
      description: "Payment for order #12342 was successful",
      time: "2 hours ago",
      isRead: false,
    },
    {
      id: 3,
      title: "Low stock alert",
      description: "Tilapia Fillet Strips is running low on stock",
      time: "Yesterday",
      isRead: true,
    },
  ]
  
  const messages = [
    {
      id: 1,
      sender: "Jane Cooper",
      avatar: "/placeholder-user.jpg",
      message: "Hello, I have a question about my order #12345",
      time: "10 min ago",
      isRead: false,
    },
    {
      id: 2,
      sender: "Wade Warren",
      avatar: "/placeholder-user.jpg",
      message: "When will my order be delivered?",
      time: "1 hour ago",
      isRead: false,
    },
    {
      id: 3,
      sender: "Esther Howard",
      avatar: "/placeholder-user.jpg",
      message: "Thanks for the quick response!",
      time: "3 hours ago",
      isRead: true,
    },
  ]
  
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        {/* Left: Menu button and search */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onMenuButtonClick}
            className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="hidden md:flex items-center max-w-md">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
              />
            </div>
          </div>
        </div>
        
        {/* Right: Notifications and user menu */}
        <div className="flex items-center space-x-3">
          {/* Theme toggle */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          
          {/* Messages */}
          <div className="relative">
            <button
              onClick={() => {
                setIsMessagesOpen(!isMessagesOpen)
                if (isNotificationsOpen) setIsNotificationsOpen(false)
                if (isUserMenuOpen) setIsUserMenuOpen(false)
              }}
              className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 relative transition-colors duration-200"
            >
              <MessageSquare className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-blue-500 rounded-full"></span>
            </button>
            
            {/* Messages dropdown */}
            {isMessagesOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-10 transform transition-all duration-200 origin-top-right">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900">Messages</h3>
                    <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-600">
                      {messages.filter(m => !m.isRead).length} new
                    </span>
                  </div>
                </div>
                
                <div className="max-h-72 overflow-y-auto">
                  {messages.map((message) => (
                    <div 
                      key={message.id} 
                      className={`p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors duration-150 ${
                        message.isRead ? "" : "bg-blue-50/30"
                      }`}
                    >
                      <div className="flex items-start">
                        <div className="h-10 w-10 rounded-full overflow-hidden flex-shrink-0">
                          <Image
                            src={message.avatar}
                            alt={message.sender}
                            width={40}
                            height={40}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="ml-3 flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900">{message.sender}</p>
                            <p className="text-xs text-gray-500">{message.time}</p>
                          </div>
                          <p className="text-xs text-gray-600 mt-1 truncate">{message.message}</p>
                        </div>
                        {!message.isRead && (
                          <span className="h-2 w-2 bg-blue-500 rounded-full flex-shrink-0 ml-2 mt-2"></span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="p-2 border-t border-gray-200">
                  <Link href="/admin/messages" className="w-full px-4 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-md flex items-center justify-center transition-colors duration-200">
                    View all messages
                  </Link>
                </div>
              </div>
            )}
          </div>
          
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen)
                if (isMessagesOpen) setIsMessagesOpen(false)
                if (isUserMenuOpen) setIsUserMenuOpen(false)
              }}
              className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 relative transition-colors duration-200"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
            </button>
            
            {/* Notifications dropdown */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-10 transform transition-all duration-200 origin-top-right">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                    <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-600">
                      {notifications.filter(n => !n.isRead).length} new
                    </span>
                  </div>
                </div>
                
                <div className="max-h-72 overflow-y-auto">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors duration-150 ${
                        notification.isRead ? "" : "bg-red-50/30"
                      }`}
                    >
                      <div className="flex items-start">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                          <p className="text-xs text-gray-600 mt-0.5">{notification.description}</p>
                          <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                        </div>
                        {!notification.isRead && (
                          <span className="h-2 w-2 bg-red-500 rounded-full flex-shrink-0 ml-2 mt-2"></span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="p-2 border-t border-gray-200">
                  <Link href="/admin/notifications" className="w-full px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-md flex items-center justify-center transition-colors duration-200">
                    View all notifications
                  </Link>
                </div>
              </div>
            )}
          </div>
          
          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => {
                setIsUserMenuOpen(!isUserMenuOpen)
                if (isNotificationsOpen) setIsNotificationsOpen(false)
                if (isMessagesOpen) setIsMessagesOpen(false)
              }}
              className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 focus:outline-none transition-colors duration-200"
            >
              <div className="relative w-8 h-8 rounded-full overflow-hidden bg-gray-100 border border-gray-200">
                <Image
                  src="/placeholder-user.jpg"
                  alt="User"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium">John Doe</p>
                <p className="text-xs text-gray-500">Admin</p>
              </div>
              <ChevronDown className="hidden md:block h-4 w-4 text-gray-500" />
            </button>
            
            {/* User dropdown */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10 transform transition-all duration-200 origin-top-right">
                <div className="py-1">
                  <Link 
                    href="/admin/profile"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <User className="h-4 w-4 mr-3 text-gray-500" />
                    Profile
                  </Link>
                  <Link 
                    href="/admin/settings"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <Settings className="h-4 w-4 mr-3 text-gray-500" />
                    Settings
                  </Link>
                  <Link 
                    href="/admin/help"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <HelpCircle className="h-4 w-4 mr-3 text-gray-500" />
                    Help
                  </Link>
                  <div className="border-t border-gray-100 my-1"></div>
                  <button
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <LogOut className="h-4 w-4 mr-3 text-gray-500" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
} 