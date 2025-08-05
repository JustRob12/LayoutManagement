'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { Upload, Save, ArrowLeft, Download, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { DESIGN_TYPES, STATUS_WORK, STATUS_PAYMENT } from '@/types'

const projectSchema = z.object({
  client_name: z.string().min(1, 'Client name is required'),
  design_type: z.string().min(1, 'Design type is required'),
  inspiration_link: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  deadline: z.string().min(1, 'Deadline is required'),
  status_work: z.string().min(1, 'Work status is required'),
  status_payment: z.string().min(1, 'Payment status is required'),
  drive_link: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  notes: z.string().optional(),
  completion_image: z.string().optional()
})

export default function EditProject() {
  const params = useParams()
  const router = useRouter()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [uploadProgress, setUploadProgress] = useState(0)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm({
    resolver: zodResolver(projectSchema)
  })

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
      setUploadedFiles(data.uploaded_files || [])
      
      // Set form values
      setValue('client_name', data.client_name)
      setValue('design_type', data.design_type)
      setValue('inspiration_link', data.inspiration_link || '')
      setValue('deadline', data.deadline)
      setValue('status_work', data.status_work)
             setValue('status_payment', data.status_payment)
       setValue('drive_link', data.drive_link || '')
       setValue('notes', data.notes || '')
       setValue('completion_image', data.completion_image || '')
    } catch (error) {
      console.error('Error fetching project:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return

    setUploadProgress(0)
    const newUploadedFiles = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `project-files/${fileName}`

      try {
        const { error: uploadError } = await supabase.storage
          .from('project-files')
          .upload(filePath, file)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('project-files')
          .getPublicUrl(filePath)

        newUploadedFiles.push({
          name: file.name,
          url: publicUrl,
          path: filePath
        })

        setUploadProgress(((i + 1) / files.length) * 100)
      } catch (error) {
        console.error('Error uploading file:', error)
      }
    }

    setUploadedFiles(prev => [...prev, ...newUploadedFiles])
    setUploadProgress(0)
  }

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      const projectData = {
        ...data,
        uploaded_files: uploadedFiles,
        updated_at: new Date().toISOString()
      }

      const { error } = await supabase
        .from('projects')
        .update(projectData)
        .eq('id', params.id)

      if (error) throw error

      router.push(`/project/${params.id}`)
    } catch (error) {
      console.error('Error updating project:', error)
      alert('Error updating project. Please try again.')
    } finally {
      setSaving(false)
    }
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
      <div className="flex items-center space-x-4">
        <Link
          href={`/project/${params.id}`}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Project</h1>
          <p className="text-gray-600 mt-2">Update project details for {project.client_name}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Client Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Client Name *
              </label>
              <input
                type="text"
                {...register('client_name')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                placeholder="Enter client name"
              />
              {errors.client_name && (
                <p className="text-red-600 text-sm mt-1">{errors.client_name.message}</p>
              )}
            </div>

            {/* Design Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Design Type *
              </label>
              <select
                {...register('design_type')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              >
                {DESIGN_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              {errors.design_type && (
                <p className="text-red-600 text-sm mt-1">{errors.design_type.message}</p>
              )}
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deadline *
              </label>
              <input
                type="date"
                {...register('deadline')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              />
              {errors.deadline && (
                <p className="text-red-600 text-sm mt-1">{errors.deadline.message}</p>
              )}
            </div>

            {/* Status Work */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Work Status *
              </label>
              <select
                {...register('status_work')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              >
                {STATUS_WORK.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              {errors.status_work && (
                <p className="text-red-600 text-sm mt-1">{errors.status_work.message}</p>
              )}
            </div>

            {/* Payment Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Status *
              </label>
              <select
                {...register('status_payment')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              >
                {STATUS_PAYMENT.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              {errors.status_payment && (
                <p className="text-red-600 text-sm mt-1">{errors.status_payment.message}</p>
              )}
            </div>

                         {/* Complete Status */}
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-2">
                 Complete
               </label>
               <input
                 type="checkbox"
                 {...register('is_complete')}
                 className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
               />
               <span className="ml-2 text-sm text-gray-600">Mark as complete</span>
             </div>

             {/* Completion Image */}
             <div>
               <label className="block text-sm font-medium text-gray-700 mb-2">
                 Completion Image URL (Optional)
               </label>
               <input
                 type="url"
                 {...register('completion_image')}
                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                 placeholder="https://example.com/completion-image.jpg"
               />
               {errors.completion_image && (
                 <p className="text-red-600 text-sm mt-1">{errors.completion_image.message}</p>
               )}
             </div>
          </div>

          {/* Inspiration Link */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Inspiration Link (Optional)
            </label>
            <input
              type="url"
              {...register('inspiration_link')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              placeholder="https://example.com/inspiration (optional)"
            />
            {errors.inspiration_link && (
              <p className="text-red-600 text-sm mt-1">{errors.inspiration_link.message}</p>
            )}
          </div>

          {/* Drive Link */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Google Drive Link (Optional)
            </label>
            <input
              type="url"
              {...register('drive_link')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              placeholder="https://drive.google.com/... (optional)"
            />
            {errors.drive_link && (
              <p className="text-red-600 text-sm mt-1">{errors.drive_link.message}</p>
            )}
          </div>

          {/* Notes */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              {...register('notes')}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              placeholder="Additional notes about the project... (optional)"
            />
          </div>
        </div>

        {/* File Upload */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Files</h2>
          
          {/* Existing Files */}
          {uploadedFiles.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Current Files:</h3>
              <div className="space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                    <span className="text-sm text-gray-700">{file.name}</span>
                    <div className="flex items-center space-x-2">
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center text-blue-600 hover:text-blue-800"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Download
                      </a>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="flex items-center text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload New Files */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Drop files here or click to upload</p>
            <input
              type="file"
              multiple
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
              id="file-upload"
              accept="image/*,.pdf,.doc,.docx"
            />
            <label
              htmlFor="file-upload"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Choose Files
            </label>
          </div>

          {/* Upload Progress */}
          {uploadProgress > 0 && (
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">Uploading... {Math.round(uploadProgress)}%</p>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Link
            href={`/project/${params.id}`}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
} 