'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Calendar, ChevronLeft, ChevronRight, Clock, AlertCircle, CheckCircle } from 'lucide-react'
import Link from 'next/link'

export default function CalendarView() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('deadline', { ascending: true })

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const getProjectsForDate = (date) => {
    return projects.filter(project => {
      const projectDate = new Date(project.deadline)
      return projectDate.toDateString() === date.toDateString()
    })
  }

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date()
  }

  const getStatusColor = (status, deadline) => {
    if (isOverdue(deadline) && status !== 'Complete') {
      return 'bg-red-100 text-red-800 border-red-200'
    }
    
    switch (status) {
      case 'Complete':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'Ongoing':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'Stuck':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'Needs Revision':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Complete':
        return <CheckCircle className="w-3 h-3" />
      case 'Stuck':
      case 'Needs Revision':
        return <AlertCircle className="w-3 h-3" />
      default:
        return <Clock className="w-3 h-3" />
    }
  }

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentDate)
    const firstDayOfMonth = getFirstDayOfMonth(currentDate)
    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>)
    }

    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
      const dayProjects = getProjectsForDate(date)
      const isToday = date.toDateString() === new Date().toDateString()
      const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString()

      days.push(
        <div
          key={day}
          className={`p-2 min-h-[100px] border border-gray-200 ${
            isToday ? 'bg-blue-50' : ''
          } ${isSelected ? 'ring-2 ring-blue-500' : ''} hover:bg-gray-50 cursor-pointer`}
          onClick={() => setSelectedDate(date)}
        >
          <div className="flex justify-between items-start mb-1">
            <span className={`text-sm font-medium ${
              isToday ? 'text-blue-600' : 'text-gray-900'
            }`}>
              {day}
            </span>
            {dayProjects.length > 0 && (
              <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">
                {dayProjects.length}
              </span>
            )}
          </div>
          
          <div className="space-y-1">
            {dayProjects.slice(0, 3).map((project) => (
              <div
                key={project.id}
                className={`text-xs p-1 rounded border ${getStatusColor(project.status_work, project.deadline)}`}
              >
                <div className="flex items-center justify-between">
                  <span className="truncate">{project.client_name}</span>
                  {getStatusIcon(project.status_work)}
                </div>
                <div className="text-xs opacity-75 truncate">{project.design_type}</div>
              </div>
            ))}
            {dayProjects.length > 3 && (
              <div className="text-xs text-gray-500 text-center">
                +{dayProjects.length - 3} more
              </div>
            )}
          </div>
        </div>
      )
    }

    return days
  }

  const getMonthName = (date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const getCurrentYear = () => {
    return new Date().getFullYear()
  }

  const getYearRange = () => {
    const currentYear = getCurrentYear()
    const years = []
    for (let i = currentYear - 5; i <= currentYear + 5; i++) {
      years.push(i)
    }
    return years
  }

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
    setSelectedDate(new Date())
  }

  const handleMonthChange = (monthIndex) => {
    setCurrentDate(new Date(currentDate.getFullYear(), monthIndex, 1))
  }

  const handleYearChange = (year) => {
    setCurrentDate(new Date(year, currentDate.getMonth(), 1))
  }

  const getSelectedDateProjects = () => {
    if (!selectedDate) return []
    return getProjectsForDate(selectedDate)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Calendar View</h1>
        <p className="text-gray-600 mt-2">View project deadlines and schedules</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            {/* Calendar Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={goToPreviousMonth}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                {/* Month and Year Selectors */}
                <div className="flex items-center space-x-2">
                  <select
                    value={currentDate.getMonth()}
                    onChange={(e) => handleMonthChange(parseInt(e.target.value))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                  >
                    {months.map((month, index) => (
                      <option key={month} value={index}>{month}</option>
                    ))}
                  </select>
                  
                  <select
                    value={currentDate.getFullYear()}
                    onChange={(e) => handleYearChange(parseInt(e.target.value))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white"
                  >
                    {getYearRange().map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                
                <button
                  onClick={goToNextMonth}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <button
                onClick={goToToday}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Today
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Day Headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
              
              {/* Calendar Days */}
              {renderCalendar()}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Selected Date Info */}
          {selectedDate && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
              
              {getSelectedDateProjects().length === 0 ? (
                <p className="text-gray-500 text-sm">No projects due on this date</p>
              ) : (
                <div className="space-y-3">
                  {getSelectedDateProjects().map((project) => (
                    <Link
                      key={project.id}
                      href={`/project/${project.id}`}
                      className="block p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-gray-900">{project.client_name}</h4>
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status_work, project.deadline)}`}>
                          {project.status_work}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{project.design_type}</p>
                      {isOverdue(project.deadline) && project.status_work !== 'Complete' && (
                        <p className="text-xs text-red-600 mt-1">Overdue</p>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Upcoming Deadlines */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Deadlines</h3>
            <div className="space-y-3">
              {projects
                .filter(project => new Date(project.deadline) >= new Date())
                .slice(0, 5)
                .map((project) => (
                  <Link
                    key={project.id}
                    href={`/project/${project.id}`}
                    className="block p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-gray-900">{project.client_name}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status_work, project.deadline)}`}>
                        {project.status_work}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{project.design_type}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Due: {new Date(project.deadline).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
            </div>
          </div>

          {/* Overdue Projects */}
          {projects.filter(project => isOverdue(project.deadline) && project.status_work !== 'Complete').length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-red-900 mb-4">Overdue Projects</h3>
              <div className="space-y-3">
                {projects
                  .filter(project => isOverdue(project.deadline) && project.status_work !== 'Complete')
                  .slice(0, 3)
                  .map((project) => (
                    <Link
                      key={project.id}
                      href={`/project/${project.id}`}
                      className="block p-3 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-gray-900">{project.client_name}</h4>
                        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
                          Overdue
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{project.design_type}</p>
                      <p className="text-xs text-red-600 mt-1">
                        Due: {new Date(project.deadline).toLocaleDateString()}
                      </p>
                    </Link>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 