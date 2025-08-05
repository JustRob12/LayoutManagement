'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Edit, Calendar, Link as LinkIcon, Download, Trash2, Save, X, Settings } from 'lucide-react'
import Link from 'next/link'
import { DESIGN_TYPES, STATUS_WORK, STATUS_PAYMENT } from '@/types'

export default function ProjectDetails() {
  const params = useParams()
  const router = useRouter()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({})
  const [showQuickStatus, setShowQuickStatus] = useState(false)
  const [quickStatus, setQuickStatus] = useState({
    status_work: '',
    status_payment: '',
    is_complete: false
  })
  const [completionImage, setCompletionImage] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)

  useEffect(() => {
    fetchProject()
  }, [params.id])

  const fetchProject = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', params.id)
        .single()

      if (error) throw error
      setProject(data)
      setFormData(data)
      setQuickStatus({
        status_work: data.status_work,
        status_payment: data.status_payment,
        is_complete: data.is_complete
      })
    } catch (error) {
      console.error('Error fetching project:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('projects')
        .update(formData)
        .eq('id', params.id)

      if (error) throw error
      setProject(formData)
      setEditing(false)
    } catch (error) {
      console.error('Error updating project:', error)
      alert('Error updating project. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleQuickStatusUpdate = async () => {
    setSaving(true)
    setUploadingImage(true)
    
    try {
      let completionImageUrl = null
      
      // Upload completion image if provided and project is being marked as complete
      if (completionImage && quickStatus.is_complete) {
        const fileExt = completionImage.name.split('.').pop()
        const fileName = `completion-${params.id}-${Date.now()}.${fileExt}`
        const filePath = `project-files/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('project-files')
          .upload(filePath, completionImage)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('project-files')
          .getPublicUrl(filePath)

        completionImageUrl = publicUrl
      }

      const updateData = {
        ...quickStatus,
        ...(completionImageUrl && { completion_image: completionImageUrl })
      }

      const { error } = await supabase
        .from('projects')
        .update(updateData)
        .eq('id', params.id)

      if (error) throw error
      
      setProject({ ...project, ...updateData })
      setShowQuickStatus(false)
      setCompletionImage(null)
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Error updating status. Please try again.')
    } finally {
      setSaving(false)
      setUploadingImage(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this project?')) return

    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', params.id)

      if (error) throw error
      router.push('/clients')
    } catch (error) {
      console.error('Error deleting project:', error)
      alert('Error deleting project. Please try again.')
    }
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

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date() && project?.status_work !== 'Complete'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">Project not found.</p>
        <Link href="/clients" className="text-blue-600 hover:underline">
          Back to projects
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/clients"
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project.client_name}</h1>
            <p className="text-gray-600 mt-1">{project.design_type}</p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          {!editing ? (
            <>
              <button
                onClick={() => setShowQuickStatus(true)}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Settings className="w-4 h-4 mr-2" />
                Quick Status
              </button>
              <button
                onClick={() => setEditing(true)}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  setEditing(false)
                  setFormData(project)
                }}
                className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Saving...' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Quick Status Modal */}
      {showQuickStatus && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg border p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Quick Status Update</h3>
              <button
                onClick={() => setShowQuickStatus(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Work Status
                </label>
                <select
                  value={quickStatus.status_work}
                  onChange={(e) => setQuickStatus({ ...quickStatus, status_work: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                >
                  {STATUS_WORK.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Payment Status
                </label>
                <select
                  value={quickStatus.status_payment}
                  onChange={(e) => setQuickStatus({ ...quickStatus, status_payment: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                >
                  {STATUS_PAYMENT.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={quickStatus.is_complete}
                  onChange={(e) => setQuickStatus({ ...quickStatus, is_complete: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-black">Mark as complete</span>
              </div>

              {/* Completion Image Upload */}
              {quickStatus.is_complete && (
                <div>
                  <label className="block text-sm font-medium text-black mb-2">
                    Completion Image (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    {completionImage ? (
                      <div className="space-y-2">
                        <img 
                          src={URL.createObjectURL(completionImage)} 
                          alt="Preview" 
                          className="w-full h-32 object-cover rounded"
                        />
                        <p className="text-sm text-gray-600">{completionImage.name}</p>
                        <button
                          type="button"
                          onClick={() => setCompletionImage(null)}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-gray-600 mb-2">Upload completion image</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setCompletionImage(e.target.files[0])}
                          className="hidden"
                          id="completion-image"
                        />
                        <label
                          htmlFor="completion-image"
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer text-sm"
                        >
                          Choose Image
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowQuickStatus(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleQuickStatusUpdate}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Project Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Client Name</label>
                {editing ? (
                  <input
                    type="text"
                    value={formData.client_name || ''}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{project.client_name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Design Type</label>
                {editing ? (
                  <select
                    value={formData.design_type || ''}
                    onChange={(e) => setFormData({ ...formData, design_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {DESIGN_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                ) : (
                  <p className="text-gray-900">{project.design_type}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Deadline</label>
                {editing ? (
                  <input
                    type="date"
                    value={formData.deadline || ''}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                    <p className={`text-gray-900 ${isOverdue(project.deadline) ? 'text-red-600 font-medium' : ''}`}>
                      {formatDate(project.deadline)}
                      {isOverdue(project.deadline) && ' (Overdue)'}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Work Status</label>
                {editing ? (
                  <select
                    value={formData.status_work || ''}
                    onChange={(e) => setFormData({ ...formData, status_work: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {STATUS_WORK.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                ) : (
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status_work, 'work')}`}>
                    {project.status_work}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Status</label>
                {editing ? (
                  <select
                    value={formData.status_payment || ''}
                    onChange={(e) => setFormData({ ...formData, status_payment: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {STATUS_PAYMENT.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                ) : (
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status_payment, 'payment')}`}>
                    {project.status_payment}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Complete</label>
                {editing ? (
                  <input
                    type="checkbox"
                    checked={formData.is_complete || false}
                    onChange={(e) => setFormData({ ...formData, is_complete: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                ) : (
                  <span className={`px-2 py-1 text-xs rounded-full ${project.is_complete ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {project.is_complete ? 'Complete' : 'In Progress'}
                  </span>
                )}
              </div>
            </div>

            {/* Links */}
            {(project.inspiration_link || project.drive_link) && (
              <div className="mt-6 space-y-3">
                {project.inspiration_link && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Inspiration Link</label>
                    {editing ? (
                      <input
                        type="url"
                        value={formData.inspiration_link || ''}
                        onChange={(e) => setFormData({ ...formData, inspiration_link: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <a
                        href={project.inspiration_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-blue-600 hover:underline"
                      >
                        <LinkIcon className="w-4 h-4 mr-2" />
                        View inspiration
                      </a>
                    )}
                  </div>
                )}

                {project.drive_link && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Google Drive Link</label>
                    {editing ? (
                      <input
                        type="url"
                        value={formData.drive_link || ''}
                        onChange={(e) => setFormData({ ...formData, drive_link: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    ) : (
                      <a
                        href={project.drive_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-blue-600 hover:underline"
                      >
                        <LinkIcon className="w-4 h-4 mr-2" />
                        Open in Drive
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            {project.notes && (
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                {editing ? (
                  <textarea
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-700 whitespace-pre-wrap">{project.notes}</p>
                )}
              </div>
            )}
          </div>

          {/* Completion Image */}
          {project.completion_image && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Completion Image</h2>
              <div className="space-y-4">
                <img 
                  src={project.completion_image} 
                  alt="Project completion" 
                  className="w-full max-w-md h-auto rounded-lg shadow-sm"
                />
                <a
                  href={project.completion_image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-blue-600 hover:text-blue-800"
                >
                  <Download className="w-4 h-4 mr-1" />
                  View Full Size
                </a>
              </div>
            </div>
          )}

          {/* Files */}
          {project.uploaded_files && project.uploaded_files.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Files</h2>
              <div className="space-y-2">
                {project.uploaded_files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                    <span className="text-sm text-gray-700">{file.name}</span>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-blue-600 hover:text-blue-800"
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Summary */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Created:</span>
                <span className="text-gray-900">{formatDate(project.created_at)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Days until deadline:</span>
                <span className={`font-medium ${isOverdue(project.deadline) ? 'text-red-600' : 'text-gray-900'}`}>
                  {Math.ceil((new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24))} days
                </span>
              </div>
            </div>
          </div>


        </div>
      </div>
    </div>
  )
} 