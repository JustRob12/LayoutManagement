'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Search, Filter, Eye, Edit, Calendar } from 'lucide-react'
import Link from 'next/link'
import { DESIGN_TYPES, STATUS_WORK, STATUS_PAYMENT } from '@/types'

export default function ClientList() {
  const searchParams = useSearchParams()
  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    designType: '',
    statusWork: '',
    statusPayment: '',
    isComplete: ''
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    // Handle URL parameters for filtering
    const statusWork = searchParams.get('statusWork')
    const statusPayment = searchParams.get('statusPayment')
    const isComplete = searchParams.get('isComplete')
    const needsAttention = searchParams.get('needsAttention')
    
    if (statusWork || statusPayment || isComplete || needsAttention) {
      setFilters(prev => ({
        ...prev,
        ...(statusWork && { statusWork }),
        ...(statusPayment && { statusPayment }),
        ...(isComplete && { isComplete }),
        ...(needsAttention && { needsAttention })
      }))
    }
  }, [searchParams])

  useEffect(() => {
    applyFilters()
  }, [projects, searchTerm, filters])

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setProjects(data || [])
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...projects]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(project =>
        project.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.design_type.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Design type filter
    if (filters.designType) {
      filtered = filtered.filter(project => project.design_type === filters.designType)
    }

    // Status work filter - handle special case for "Needs Attention"
    if (filters.statusWork) {
      filtered = filtered.filter(project => project.status_work === filters.statusWork)
    }

    // Handle "Needs Attention" filter (includes both Stuck and Needs Revision)
    if (filters.needsAttention) {
      filtered = filtered.filter(project => 
        project.status_work === 'Stuck' || project.status_work === 'Needs Revision'
      )
    }

    // Status payment filter
    if (filters.statusPayment) {
      filtered = filtered.filter(project => project.status_payment === filters.statusPayment)
    }

    // Complete filter
    if (filters.isComplete !== '') {
      filtered = filtered.filter(project => project.is_complete === (filters.isComplete === 'true'))
    }

    setFilteredProjects(filtered)
    setTotalPages(Math.ceil(filtered.length / itemsPerPage))
    setCurrentPage(1)
  }

  const getStatusColor = (status, type) => {
    if (type === 'work') {
      return status === 'Complete' ? 'bg-green-100 text-green-800' :
             status === 'Ongoing' ? 'bg-blue-100 text-blue-800' :
             status === 'Stuck' ? 'bg-red-100 text-red-800' :
             'bg-yellow-100 text-yellow-800'
    } else {
      return status === 'Paid' ? 'bg-green-100 text-green-800' :
             status === 'Not Paid' ? 'bg-red-100 text-red-800' :
             'bg-yellow-100 text-yellow-800'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const paginatedProjects = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Client Projects</h1>
          <p className="text-gray-600 mt-2">Manage all your design projects</p>
        </div>
        <Link
          href="/new-request"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          New Project
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                             <input
                 type="text"
                 placeholder="Search projects..."
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
               />
            </div>
          </div>

          {/* Design Type Filter */}
          <div>
            <select
              value={filters.designType}
              onChange={(e) => setFilters({ ...filters, designType: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            >
              <option value="">All Types</option>
              {DESIGN_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Status Work Filter */}
          <div>
            <select
              value={filters.statusWork}
              onChange={(e) => setFilters({ ...filters, statusWork: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            >
              <option value="">All Status</option>
              {STATUS_WORK.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          {/* Payment Status Filter */}
          <div>
            <select
              value={filters.statusPayment}
              onChange={(e) => setFilters({ ...filters, statusPayment: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            >
              <option value="">All Payments</option>
              {STATUS_PAYMENT.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          {/* Complete Filter */}
          <div>
            <select
              value={filters.isComplete}
              onChange={(e) => setFilters({ ...filters, isComplete: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
            >
              <option value="">All</option>
              <option value="true">Complete</option>
              <option value="false">Incomplete</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">
            Projects ({filteredProjects.length})
          </h2>
        </div>

        {paginatedProjects.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            {projects.length === 0 ? (
              <div>
                <p>No projects yet.</p>
                <Link href="/new-request" className="text-blue-600 hover:underline">
                  Create your first project
                </Link>
              </div>
            ) : (
              'No projects match your filters.'
            )}
          </div>
        ) : (
          <div className="divide-y">
            {paginatedProjects.map((project) => (
              <div key={project.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="font-medium text-gray-900">{project.client_name}</h3>
                        <p className="text-sm text-gray-600">{project.design_type}</p>
                        {project.deadline && (
                          <p className="text-xs text-gray-500 flex items-center mt-1">
                            <Calendar className="w-3 h-3 mr-1" />
                            Due: {formatDate(project.deadline)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status_work, 'work')}`}>
                      {project.status_work}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status_payment, 'payment')}`}>
                      {project.status_payment}
                    </span>
                    {project.is_complete && (
                      <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                        Complete
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <Link
                      href={`/project/${project.id}`}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <Link
                      href={`/project/${project.id}/edit`}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-700">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredProjects.length)} of {filteredProjects.length} results
              </p>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 