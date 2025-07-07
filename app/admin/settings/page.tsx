"use client"

import { useState } from "react"
import { 
  User, 
  Lock, 
  Bell, 
  Globe, 
  CreditCard, 
  Save,
  Upload,
  Trash2,
  Check,
  X,
  AlertTriangle
} from "lucide-react"
import Image from "next/image"

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<string>("profile")
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "success" | "error">("idle")
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: "John Doe",
    email: "john.doe@mfish.co.ke",
    phone: "+254 712 345 678",
    role: "Administrator",
    bio: "Restaurant manager with over 5 years of experience in the food industry.",
    language: "English",
    timezone: "Africa/Nairobi",
  })
  
  // Security form state
  const [securityForm, setSecurityForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: true,
  })
  
  // Notification settings state
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    orderNotifications: true,
    stockAlerts: true,
    marketingUpdates: false,
    systemUpdates: true,
  })
  
  // Handle profile form changes
  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setProfileForm({
      ...profileForm,
      [name]: value,
    })
  }
  
  // Handle security form changes
  const handleSecurityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setSecurityForm({
      ...securityForm,
      [name]: type === "checkbox" ? checked : value,
    })
  }
  
  // Handle notification settings changes
  const handleNotificationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target
    setNotificationSettings({
      ...notificationSettings,
      [name]: checked,
    })
  }
  
  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSaveStatus("saving")
    
    // Simulate API call
    setTimeout(() => {
      setSaveStatus("success")
      
      // Reset status after a delay
      setTimeout(() => {
        setSaveStatus("idle")
      }, 3000)
    }, 1500)
  }
  
  // Render save button with appropriate state
  const renderSaveButton = () => {
    switch (saveStatus) {
      case "idle":
        return (
          <button 
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 flex items-center transition-colors duration-200"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </button>
        )
      case "saving":
        return (
          <button 
            disabled
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm opacity-70 flex items-center"
          >
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Saving...
          </button>
        )
      case "success":
        return (
          <button 
            disabled
            className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md shadow-sm flex items-center"
          >
            <Check className="h-4 w-4 mr-2" />
            Saved
          </button>
        )
      case "error":
        return (
          <button 
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 flex items-center transition-colors duration-200"
          >
            <AlertTriangle className="h-4 w-4 mr-2" />
            Try Again
          </button>
        )
    }
  }
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your account settings and preferences.</p>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "profile" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <User className="h-4 w-4 mr-2" />
                Profile
              </div>
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "security" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <Lock className="h-4 w-4 mr-2" />
                Security
              </div>
            </button>
            <button
              onClick={() => setActiveTab("notifications")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "notifications" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </div>
            </button>
            <button
              onClick={() => setActiveTab("preferences")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "preferences" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <Globe className="h-4 w-4 mr-2" />
                Preferences
              </div>
            </button>
            <button
              onClick={() => setActiveTab("billing")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "billing" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <CreditCard className="h-4 w-4 mr-2" />
                Billing
              </div>
            </button>
          </div>
        </div>
        
        {/* Tab content */}
        <div className="p-6">
          <form onSubmit={handleSubmit}>
            {/* Profile Tab */}
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex-shrink-0">
                    <div className="relative">
                      <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100 border border-gray-200">
                        <Image
                          src="/placeholder-user.jpg"
                          alt="Profile"
                          width={96}
                          height={96}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="absolute -bottom-1 -right-1">
                        <button 
                          type="button"
                          className="p-1.5 rounded-full bg-red-600 text-white border-2 border-white hover:bg-red-700 transition-colors duration-200"
                        >
                          <Upload className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={profileForm.name}
                          onChange={handleProfileChange}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={profileForm.email}
                          onChange={handleProfileChange}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={profileForm.phone}
                          onChange={handleProfileChange}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                        />
                      </div>
                      <div>
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                          Role
                        </label>
                        <input
                          type="text"
                          id="role"
                          name="role"
                          value={profileForm.role}
                          onChange={handleProfileChange}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                          disabled
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                        Bio
                      </label>
                      <textarea
                        id="bio"
                        name="bio"
                        rows={3}
                        value={profileForm.bio}
                        onChange={handleProfileChange}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-1">
                      Language
                    </label>
                    <select
                      id="language"
                      name="language"
                      value={profileForm.language}
                      onChange={handleProfileChange}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                    >
                      <option value="English">English</option>
                      <option value="Swahili">Swahili</option>
                      <option value="French">French</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 mb-1">
                      Timezone
                    </label>
                    <select
                      id="timezone"
                      name="timezone"
                      value={profileForm.timezone}
                      onChange={handleProfileChange}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                    >
                      <option value="Africa/Nairobi">Africa/Nairobi (EAT)</option>
                      <option value="UTC">UTC</option>
                      <option value="Europe/London">Europe/London (GMT)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
            
            {/* Security Tab */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        id="currentPassword"
                        name="currentPassword"
                        value={securityForm.currentPassword}
                        onChange={handleSecurityChange}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        id="newPassword"
                        name="newPassword"
                        value={securityForm.newPassword}
                        onChange={handleSecurityChange}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                      />
                    </div>
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={securityForm.confirmPassword}
                        onChange={handleSecurityChange}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                      />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Password must be at least 8 characters and include a number and a special character.
                  </p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Two-Factor Authentication</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-700">Add an extra layer of security to your account</p>
                      <p className="text-xs text-gray-500 mt-1">
                        We'll send a verification code to your phone each time you sign in.
                      </p>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="twoFactorEnabled"
                        name="twoFactorEnabled"
                        checked={securityForm.twoFactorEnabled}
                        onChange={handleSecurityChange}
                        className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                      />
                      <label htmlFor="twoFactorEnabled" className="ml-2 text-sm text-gray-700">
                        Enable
                      </label>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Sessions</h3>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Current Session</p>
                        <p className="text-xs text-gray-500 mt-1">Nairobi, Kenya • Chrome on Windows</p>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Notifications Tab */}
            {activeTab === "notifications" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Email Notifications</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700">Email Notifications</p>
                        <p className="text-xs text-gray-500 mt-1">Receive emails for important updates</p>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="emailNotifications"
                          name="emailNotifications"
                          checked={notificationSettings.emailNotifications}
                          onChange={handleNotificationChange}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700">Order Notifications</p>
                        <p className="text-xs text-gray-500 mt-1">Receive notifications for new orders</p>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="orderNotifications"
                          name="orderNotifications"
                          checked={notificationSettings.orderNotifications}
                          onChange={handleNotificationChange}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700">Stock Alerts</p>
                        <p className="text-xs text-gray-500 mt-1">Receive alerts when inventory is low</p>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="stockAlerts"
                          name="stockAlerts"
                          checked={notificationSettings.stockAlerts}
                          onChange={handleNotificationChange}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700">Marketing Updates</p>
                        <p className="text-xs text-gray-500 mt-1">Receive marketing and promotional emails</p>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="marketingUpdates"
                          name="marketingUpdates"
                          checked={notificationSettings.marketingUpdates}
                          onChange={handleNotificationChange}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700">System Updates</p>
                        <p className="text-xs text-gray-500 mt-1">Receive notifications about system updates</p>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="systemUpdates"
                          name="systemUpdates"
                          checked={notificationSettings.systemUpdates}
                          onChange={handleNotificationChange}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded transition-colors duration-200"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Preferences Tab */}
            {activeTab === "preferences" && (
              <div className="space-y-6">
                <p className="text-sm text-gray-500 text-center">
                  Preferences settings will be implemented in a future update.
                </p>
              </div>
            )}
            
            {/* Billing Tab */}
            {activeTab === "billing" && (
              <div className="space-y-6">
                <p className="text-sm text-gray-500 text-center">
                  Billing settings will be implemented in a future update.
                </p>
              </div>
            )}
            
            {/* Form actions */}
            <div className="mt-6 flex items-center justify-end">
              <button 
                type="button"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 mr-3 transition-colors duration-200"
              >
                Cancel
              </button>
              {renderSaveButton()}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
} 