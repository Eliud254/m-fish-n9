"use client"

import { useState } from "react"
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  Calendar as CalendarIcon,
  Users,
  MapPin,
  Tag,
  X,
  MoreHorizontal,
  Search
} from "lucide-react"

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<"month" | "week" | "day">("month")
  const [showEventModal, setShowEventModal] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  
  // Calendar navigation
  const goToNextPeriod = () => {
    const newDate = new Date(currentDate)
    if (view === "month") {
      newDate.setMonth(newDate.getMonth() + 1)
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() + 7)
    } else {
      newDate.setDate(newDate.getDate() + 1)
    }
    setCurrentDate(newDate)
  }
  
  const goToPreviousPeriod = () => {
    const newDate = new Date(currentDate)
    if (view === "month") {
      newDate.setMonth(newDate.getMonth() - 1)
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() - 7)
    } else {
      newDate.setDate(newDate.getDate() - 1)
    }
    setCurrentDate(newDate)
  }
  
  const goToToday = () => {
    setCurrentDate(new Date())
  }
  
  // Helper functions for date calculations
  const getMonthName = (date: Date) => {
    return date.toLocaleString('default', { month: 'long' })
  }
  
  const getYear = (date: Date) => {
    return date.getFullYear()
  }
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month + 1, 0).getDate()
  }
  
  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month, 1).getDay()
  }
  
  const isToday = (date: Date) => {
    const today = new Date()
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
  }
  
  const isSameDay = (date1: Date, date2: Date) => {
    return date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
  }
  
  // Sample events data
  const events = [
    {
      id: "1",
      title: "Staff Meeting",
      start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 15, 10, 0),
      end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 15, 11, 30),
      color: "bg-blue-100 text-blue-800 border-blue-200",
      location: "Conference Room",
      attendees: ["Jane Cooper", "Wade Warren", "Esther Howard"],
      description: "Monthly staff meeting to discuss operations and updates."
    },
    {
      id: "2",
      title: "Supplier Meeting",
      start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 18, 14, 0),
      end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 18, 15, 0),
      color: "bg-green-100 text-green-800 border-green-200",
      location: "Office",
      attendees: ["Fish Supplier Ltd"],
      description: "Meeting with tilapia supplier to discuss pricing and delivery schedules."
    },
    {
      id: "3",
      title: "Inventory Check",
      start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 22, 9, 0),
      end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 22, 12, 0),
      color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      location: "Storage Room",
      attendees: ["Cameron Williamson", "Brooklyn Simmons"],
      description: "Monthly inventory check of all food items and supplies."
    },
    {
      id: "4",
      title: "Marketing Campaign Review",
      start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 10, 13, 0),
      end: new Date(currentDate.getFullYear(), currentDate.getMonth(), 10, 14, 30),
      color: "bg-purple-100 text-purple-800 border-purple-200",
      location: "Virtual Meeting",
      attendees: ["Leslie Alexander", "Jane Cooper"],
      description: "Review performance of current marketing campaigns and plan next steps."
    },
    {
      id: "5",
      title: "New Menu Tasting",
      start: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 15, 0),
      end: new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 17, 0),
      color: "bg-red-100 text-red-800 border-red-200",
      location: "Kitchen",
      attendees: ["Head Chef", "Management Team"],
      description: "Tasting session for potential new menu items."
    }
  ]
  
  // Filter events based on search query
  const filteredEvents = searchQuery 
    ? events.filter(event => 
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.location.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : events;
  
  // Get events for a specific date
  const getEventsForDate = (date: Date) => {
    return filteredEvents.filter(event => isSameDay(event.start, date))
  }
  
  // Render the month view
  const renderMonthView = () => {
    const daysInMonth = getDaysInMonth(currentDate)
    const firstDayOfMonth = getFirstDayOfMonth(currentDate)
    const days = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="border border-gray-200 p-2 h-28"></div>)
    }
    
    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
      const dayEvents = getEventsForDate(date)
      
      days.push(
        <div 
          key={day} 
          className={`border border-gray-200 p-2 h-28 ${isToday(date) ? 'bg-red-50' : ''}`}
          onClick={() => {
            setSelectedDate(date)
            setShowEventModal(true)
          }}
        >
          <div className="flex items-center justify-between">
            <span className={`text-sm font-medium ${isToday(date) ? 'bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center' : ''}`}>
              {day}
            </span>
            {dayEvents.length > 0 && (
              <span className="text-xs text-gray-500">{dayEvents.length} events</span>
            )}
          </div>
          <div className="mt-1 space-y-1 max-h-20 overflow-y-auto">
            {dayEvents.slice(0, 3).map(event => (
              <div 
                key={event.id} 
                className={`px-2 py-1 rounded text-xs truncate ${event.color}`}
              >
                {event.title}
              </div>
            ))}
            {dayEvents.length > 3 && (
              <div className="text-xs text-gray-500 pl-2">
                +{dayEvents.length - 3} more
              </div>
            )}
          </div>
        </div>
      )
    }
    
    return (
      <div className="grid grid-cols-7 gap-0">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-500 border-b border-gray-200">
            {day}
          </div>
        ))}
        {days}
      </div>
    )
  }
  
  // Render upcoming events sidebar
  const renderUpcomingEvents = () => {
    // Sort events by date
    const sortedEvents = [...filteredEvents].sort((a, b) => a.start.getTime() - b.start.getTime())
    
    // Only show events that are today or in the future
    const now = new Date()
    const upcomingEvents = sortedEvents.filter(event => event.start >= now)
    
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900">Upcoming Events</h3>
        
        {upcomingEvents.length === 0 ? (
          <div className="text-sm text-gray-500">No upcoming events</div>
        ) : (
          upcomingEvents.slice(0, 5).map(event => (
            <div key={event.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
              <div className="flex items-start justify-between">
                <h4 className="text-sm font-medium text-gray-900">{event.title}</h4>
                <button className="text-gray-400 hover:text-gray-600">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center text-xs text-gray-500">
                  <Clock className="h-3.5 w-3.5 mr-1.5" />
                  {event.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                  {event.end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className="flex items-center text-xs text-gray-500">
                  <CalendarIcon className="h-3.5 w-3.5 mr-1.5" />
                  {event.start.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
                {event.location && (
                  <div className="flex items-center text-xs text-gray-500">
                    <MapPin className="h-3.5 w-3.5 mr-1.5" />
                    {event.location}
                  </div>
                )}
                {event.attendees && event.attendees.length > 0 && (
                  <div className="flex items-center text-xs text-gray-500">
                    <Users className="h-3.5 w-3.5 mr-1.5" />
                    {event.attendees.length} attendees
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        
        {upcomingEvents.length > 5 && (
          <button className="text-sm text-red-600 hover:text-red-800 font-medium">
            View all events
          </button>
        )}
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="mt-1 text-sm text-gray-500">Manage your schedule and events.</p>
        </div>
        <div className="mt-4 md:mt-0">
          <button 
            onClick={() => {
              setSelectedDate(new Date())
              setShowEventModal(true)
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 flex items-center transition-colors duration-200"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Event
          </button>
        </div>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main calendar area */}
        <div className="flex-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Calendar header */}
            <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center">
                <h2 className="text-xl font-semibold text-gray-900">
                  {getMonthName(currentDate)} {getYear(currentDate)}
                </h2>
                <div className="ml-4 flex items-center space-x-2">
                  <button 
                    onClick={goToPreviousPeriod}
                    className="p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button 
                    onClick={goToToday}
                    className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Today
                  </button>
                  <button 
                    onClick={goToNextPeriod}
                    className="p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search events..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                  />
                </div>
                
                <div className="flex border border-gray-300 rounded-md overflow-hidden">
                  <button 
                    onClick={() => setView("month")}
                    className={`px-3 py-1.5 text-xs font-medium ${view === "month" ? "bg-red-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}
                  >
                    Month
                  </button>
                  <button 
                    onClick={() => setView("week")}
                    className={`px-3 py-1.5 text-xs font-medium ${view === "week" ? "bg-red-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}
                  >
                    Week
                  </button>
                  <button 
                    onClick={() => setView("day")}
                    className={`px-3 py-1.5 text-xs font-medium ${view === "day" ? "bg-red-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}
                  >
                    Day
                  </button>
                </div>
              </div>
            </div>
            
            {/* Calendar body */}
            <div className="p-1">
              {view === "month" && renderMonthView()}
              {view === "week" && <div className="p-4 text-center text-gray-500">Week view coming soon</div>}
              {view === "day" && <div className="p-4 text-center text-gray-500">Day view coming soon</div>}
            </div>
          </div>
        </div>
        
        {/* Sidebar */}
        <div className="w-full lg:w-80 space-y-6">
          {/* Event categories */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Event Categories</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="w-3 h-3 rounded-full bg-blue-500 mr-2"></span>
                  <span className="text-sm text-gray-700">Meetings</span>
                </div>
                <span className="text-xs text-gray-500">2 events</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                  <span className="text-sm text-gray-700">Supplier</span>
                </div>
                <span className="text-xs text-gray-500">1 event</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></span>
                  <span className="text-sm text-gray-700">Operations</span>
                </div>
                <span className="text-xs text-gray-500">1 event</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="w-3 h-3 rounded-full bg-purple-500 mr-2"></span>
                  <span className="text-sm text-gray-700">Marketing</span>
                </div>
                <span className="text-xs text-gray-500">1 event</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span>
                  <span className="text-sm text-gray-700">Product</span>
                </div>
                <span className="text-xs text-gray-500">1 event</span>
              </div>
            </div>
          </div>
          
          {/* Upcoming events */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            {renderUpcomingEvents()}
          </div>
        </div>
      </div>
      
      {/* Event modal (simplified) */}
      {showEventModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">
                {selectedDate ? `Add Event on ${selectedDate.toLocaleDateString()}` : 'Add Event'}
              </h3>
              <button 
                onClick={() => setShowEventModal(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-sm text-gray-500 text-center">
                Event creation form would go here. This is a simplified demo.
              </p>
              <div className="mt-4 flex justify-end space-x-2">
                <button 
                  onClick={() => setShowEventModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => setShowEventModal(false)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700"
                >
                  Save Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 