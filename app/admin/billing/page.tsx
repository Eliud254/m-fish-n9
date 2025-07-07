"use client"

import { useState } from "react"
import { 
  CreditCard, 
  Download, 
  FileText, 
  Calendar, 
  Check, 
  X, 
  Plus, 
  Edit,
  Trash2,
  AlertTriangle,
  DollarSign,
  Receipt,
  ArrowUpDown,
  Settings,
  ChevronLeft,
  ChevronRight,
  Clock
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function BillingPage() {
  const [activeTab, setActiveTab] = useState<"invoices" | "payment-methods" | "plans" | "settings">("invoices")
  
  // Sample billing data
  const invoices = [
    {
      id: "INV-12345",
      date: "Oct 15, 2023",
      amount: "KSh 24,500",
      status: "Paid",
      statusColor: "bg-green-100 text-green-800",
      description: "Monthly subscription - October 2023",
    },
    {
      id: "INV-12344",
      date: "Sep 15, 2023",
      amount: "KSh 24,500",
      status: "Paid",
      statusColor: "bg-green-100 text-green-800",
      description: "Monthly subscription - September 2023",
    },
    {
      id: "INV-12343",
      date: "Aug 15, 2023",
      amount: "KSh 24,500",
      status: "Paid",
      statusColor: "bg-green-100 text-green-800",
      description: "Monthly subscription - August 2023",
    },
    {
      id: "INV-12342",
      date: "Jul 15, 2023",
      amount: "KSh 24,500",
      status: "Paid",
      statusColor: "bg-green-100 text-green-800",
      description: "Monthly subscription - July 2023",
    },
    {
      id: "INV-12341",
      date: "Jun 15, 2023",
      amount: "KSh 24,500",
      status: "Paid",
      statusColor: "bg-green-100 text-green-800",
      description: "Monthly subscription - June 2023",
    },
    {
      id: "INV-12340",
      date: "May 15, 2023",
      amount: "KSh 18,500",
      status: "Paid",
      statusColor: "bg-green-100 text-green-800",
      description: "Monthly subscription - May 2023 (Basic Plan)",
    },
  ]
  
  // Payment methods
  const paymentMethods = [
    {
      id: "pm_1",
      type: "Credit Card",
      name: "Visa ending in 4242",
      expiry: "09/2025",
      isDefault: true,
      icon: <CreditCard className="h-5 w-5 text-blue-600" />,
    },
    {
      id: "pm_2",
      type: "M-Pesa",
      name: "M-Pesa - 0712345678",
      expiry: "N/A",
      isDefault: false,
      icon: <DollarSign className="h-5 w-5 text-green-600" />,
    },
  ]
  
  // Subscription plans
  const plans = [
    {
      id: "basic",
      name: "Basic",
      price: "KSh 18,500",
      period: "per month",
      description: "For small restaurants with basic needs",
      features: [
        "Up to 500 orders per month",
        "Basic analytics",
        "Email support",
        "1 location",
        "2 admin users"
      ],
      isPopular: false,
      isCurrent: false,
    },
    {
      id: "professional",
      name: "Professional",
      price: "KSh 24,500",
      period: "per month",
      description: "For growing restaurants with advanced needs",
      features: [
        "Unlimited orders",
        "Advanced analytics",
        "Priority email & phone support",
        "Up to 3 locations",
        "5 admin users",
        "Custom branding"
      ],
      isPopular: true,
      isCurrent: true,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "KSh 45,000",
      period: "per month",
      description: "For large restaurant chains with complex needs",
      features: [
        "Unlimited orders",
        "Enterprise analytics",
        "24/7 dedicated support",
        "Unlimited locations",
        "Unlimited admin users",
        "Custom branding",
        "API access",
        "Dedicated account manager"
      ],
      isPopular: false,
      isCurrent: false,
    },
  ]
  
  // Billing settings
  const billingSettings = {
    billingEmail: "accounts@mfish.co.ke",
    billingAddress: {
      street: "123 Business Park",
      city: "Nairobi",
      country: "Kenya",
      postalCode: "00100"
    },
    taxId: "KRA-123456789",
    billingCycle: "Monthly",
    nextBillingDate: "November 15, 2023"
  }
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Billing & Subscription</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your subscription, payment methods, and billing history.</p>
      </div>
      
      {/* Subscription summary */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center">
              <h2 className="text-lg font-medium text-gray-900">Professional Plan</h2>
              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Active
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-500">Your subscription renews on November 15, 2023</p>
          </div>
          <div className="mt-4 md:mt-0 flex flex-col md:flex-row md:items-center gap-3">
            <span className="text-lg font-medium text-gray-900">KSh 24,500<span className="text-sm text-gray-500">/month</span></span>
            <button className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 flex items-center transition-colors duration-200">
              Manage Subscription
            </button>
          </div>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab("invoices")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "invoices" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Invoices
              </div>
            </button>
            <button
              onClick={() => setActiveTab("payment-methods")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "payment-methods" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <CreditCard className="h-4 w-4 mr-2" />
                Payment Methods
              </div>
            </button>
            <button
              onClick={() => setActiveTab("plans")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "plans" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <Receipt className="h-4 w-4 mr-2" />
                Plans
              </div>
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap ${
                activeTab === "settings" 
                  ? "border-red-600 text-red-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center">
                <Settings className="h-4 w-4 mr-2" />
                Billing Settings
              </div>
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {/* Invoices Tab */}
          {activeTab === "invoices" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">Invoice History</h3>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
                  <Download className="h-4 w-4 mr-2" />
                  Download All
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          Invoice
                          <ArrowUpDown className="h-4 w-4 ml-1" />
                        </div>
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          Date
                          <ArrowUpDown className="h-4 w-4 ml-1" />
                        </div>
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          Amount
                          <ArrowUpDown className="h-4 w-4 ml-1" />
                        </div>
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {invoices.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {invoice.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="h-4 w-4 mr-1.5 text-gray-400" />
                            {invoice.date}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {invoice.description}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {invoice.amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${invoice.statusColor}`}>
                            {invoice.status === "Paid" && <Check className="h-3 w-3 mr-1" />}
                            {invoice.status === "Pending" && <Clock className="h-3 w-3 mr-1" />}
                            {invoice.status === "Failed" && <X className="h-3 w-3 mr-1" />}
                            {invoice.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button className="text-blue-600 hover:text-blue-800 mr-3">
                            View
                          </button>
                          <button className="text-gray-600 hover:text-gray-800">
                            <Download className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing <span className="font-medium">1</span> to <span className="font-medium">{invoices.length}</span> of <span className="font-medium">{invoices.length}</span> invoices
                </div>
                <div className="flex space-x-2">
                  <button className="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </button>
                  <button className="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 flex items-center transition-colors duration-200">
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Payment Methods Tab */}
          {activeTab === "payment-methods" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">Your Payment Methods</h3>
                <button className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 flex items-center transition-colors duration-200">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Payment Method
                </button>
              </div>
              
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="p-2 bg-gray-100 rounded-md">
                        {method.icon}
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-900">{method.name}</p>
                        <p className="text-xs text-gray-500">Expires: {method.expiry}</p>
                      </div>
                      {method.isDefault && (
                        <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                        <Edit className="h-4 w-4" />
                      </button>
                      {!method.isDefault && (
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Plans Tab */}
          {activeTab === "plans" && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-6">Available Plans</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <div 
                    key={plan.id} 
                    className={`bg-white border rounded-lg overflow-hidden ${
                      plan.isCurrent 
                        ? 'border-red-500 ring-2 ring-red-500 ring-opacity-50' 
                        : 'border-gray-200'
                    } ${plan.isPopular ? 'relative' : ''}`}
                  >
                    {plan.isPopular && (
                      <div className="absolute top-0 right-0">
                        <div className="bg-red-500 text-white text-xs font-bold px-3 py-1 transform translate-x-8 translate-y-3 rotate-45">
                          Popular
                        </div>
                      </div>
                    )}
                    <div className="p-6">
                      <h4 className="text-xl font-bold text-gray-900">{plan.name}</h4>
                      <div className="mt-4">
                        <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                        <span className="text-gray-500 ml-1">{plan.period}</span>
                      </div>
                      <p className="mt-2 text-sm text-gray-500">{plan.description}</p>
                      <ul className="mt-6 space-y-3">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start">
                            <Check className="h-5 w-5 text-green-500 flex-shrink-0 mr-2" />
                            <span className="text-sm text-gray-700">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-8">
                        {plan.isCurrent ? (
                          <button className="w-full px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-600 rounded-md hover:bg-red-50 transition-colors duration-200">
                            Current Plan
                          </button>
                        ) : (
                          <button className="w-full px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors duration-200">
                            Switch to {plan.name}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Billing Settings Tab */}
          {activeTab === "settings" && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-6">Billing Information</h3>
              
              <div className="space-y-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-base font-medium text-gray-900">Billing Contact</h4>
                    <button className="text-sm text-red-600 hover:text-red-800 font-medium">
                      Edit
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Email</p>
                      <p className="text-sm text-gray-900 mt-1">{billingSettings.billingEmail}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Tax ID</p>
                      <p className="text-sm text-gray-900 mt-1">{billingSettings.taxId}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-base font-medium text-gray-900">Billing Address</h4>
                    <button className="text-sm text-red-600 hover:text-red-800 font-medium">
                      Edit
                    </button>
                  </div>
                  <div>
                    <p className="text-sm text-gray-900">{billingSettings.billingAddress.street}</p>
                    <p className="text-sm text-gray-900">{billingSettings.billingAddress.city}, {billingSettings.billingAddress.country} {billingSettings.billingAddress.postalCode}</p>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-base font-medium text-gray-900">Billing Cycle</h4>
                    <button className="text-sm text-red-600 hover:text-red-800 font-medium">
                      Change
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Current Cycle</p>
                      <p className="text-sm text-gray-900 mt-1">{billingSettings.billingCycle}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Next Billing Date</p>
                      <p className="text-sm text-gray-900 mt-1">{billingSettings.nextBillingDate}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-6 bg-red-50 border-red-200">
                  <h4 className="text-base font-medium text-gray-900 mb-2">Cancel Subscription</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Cancelling your subscription will disable all premium features at the end of your current billing cycle.
                  </p>
                  <button className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-300 rounded-md hover:bg-red-50 flex items-center transition-colors duration-200">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Cancel Subscription
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 