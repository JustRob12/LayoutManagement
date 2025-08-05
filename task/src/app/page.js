'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { BarChart3, Users, Clock, CheckCircle, AlertCircle, DollarSign } from 'lucide-react'
import Link from 'next/link'

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    ongoing: 0,
    complete: 0,
    stuck: 0,
    needsRevision: 0,
    paid: 0,
    notPaid: 0,
    partial: 0
  })
  const [recentProjects, setRecentProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch all projects
      const { data: projects, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      // Calculate statistics
      const total = projects.length
      const ongoing = projects.filter(p => p.status_work === 'Ongoing').length
      const complete = projects.filter(p => p.status_work === 'Complete').length
      const stuck = projects.filter(p => p.status_work === 'Stuck').length
      const needsRevision = projects.filter(p => p.status_work === 'Needs Revision').length
      const paid = projects.filter(p => p.status_payment === 'Paid').length
      const notPaid = projects.filter(p => p.status_payment === 'Not Paid').length
      const partial = projects.filter(p => p.status_payment === 'Partial').length

      setStats({
        total,
        ongoing,
        complete,
        stuck,
        needsRevision,
        paid,
        notPaid,
        partial
      })

      // Set recent projects (last 5)
      setRecentProjects(projects.slice(0, 5))
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ title, value, icon: Icon, color, href }) => (
    <Link href={href} className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow cursor-pointer">
      <div className="flex items-center">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </Link>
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Overview of your design projects</p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Projects"
          value={stats.total}
          icon={BarChart3}
          color="bg-blue-500"
          href="/clients"
        />
        <StatCard
          title="Ongoing"
          value={stats.ongoing}
          icon={Clock}
          color="bg-yellow-500"
          href="/clients?statusWork=Ongoing"
        />
        <StatCard
          title="Needs Attention"
          value={stats.stuck + stats.needsRevision}
          icon={AlertCircle}
          color="bg-red-500"
          href="/clients?needsAttention=true"
        />
      </div>

      {/* Payment Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Paid"
          value={stats.paid}
          icon={DollarSign}
          color="bg-green-500"
          href="/clients?statusPayment=Paid"
        />
        <StatCard
          title="Not Paid"
          value={stats.notPaid}
          icon={DollarSign}
          color="bg-red-500"
          href="/clients?statusPayment=Not Paid"
        />
        <StatCard
          title="Partial"
          value={stats.partial}
          icon={DollarSign}
          color="bg-yellow-500"
          href="/clients?statusPayment=Partial"
        />
      </div>

      {/* Recent Projects */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Recent Projects</h2>
        </div>
        <div className="divide-y">
          {recentProjects.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">
              No projects yet. <Link href="/new-request" className="text-blue-600 hover:underline">Create your first project</Link>
            </div>
          ) : (
            recentProjects.map((project) => (
              <div key={project.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{project.client_name}</h3>
                    <p className="text-sm text-gray-600">{project.design_type}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      project.status_work === 'Complete' ? 'bg-green-100 text-green-800' :
                      project.status_work === 'Ongoing' ? 'bg-blue-100 text-blue-800' :
                      project.status_work === 'Stuck' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {project.status_work}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      project.status_payment === 'Paid' ? 'bg-green-100 text-green-800' :
                      project.status_payment === 'Not Paid' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {project.status_payment}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {recentProjects.length > 0 && (
          <div className="px-6 py-3 border-t">
            <Link href="/clients" className="text-blue-600 hover:underline text-sm">
              View all projects →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
