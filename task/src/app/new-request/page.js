'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { Upload, Save, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { DESIGN_TYPES } from '@/types'

const projectSchema = z.object({
  client_name: z.string().min(1, 'Client name is required'),
  design_type: z.string().min(1, 'Design type is required'),
  inspiration_link: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  deadline: z.string().min(1, 'Deadline is required'),
  drive_link: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  notes: z.string().optional()
})

export default function NewRequest() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [uploadProgress, setUploadProgress] = useState(0)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm({
    resolver: zodResolver(projectSchema)
  })

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return

    setUploadProgress(0)
    const uploadedFiles = []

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

        uploadedFiles.push({
          name: file.name,
          url: publicUrl,
          path: filePath
        })

        setUploadProgress(((i + 1) / files.length) * 100)
      } catch (error) {
        console.error('Error uploading file:', error)
      }
    }

    setUploadedFiles(prev => [...prev, ...uploadedFiles])
    setUploadProgress(0)
  }

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const projectData = {
        ...data,
        status_work: 'Ongoing',
        status_payment: 'Not Paid',
        is_complete: false,
        uploaded_files: uploadedFiles,
        created_at: new Date().toISOString()
      }

      const { data: project, error } = await supabase
        .from('projects')
        .insert([projectData])
        .select()

      if (error) throw error

      reset()
      setUploadedFiles([])
      router.push(`/project/${project[0].id}`)
    } catch (error) {
      console.error('Error creating project:', error)
      alert('Error creating project. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <Link
          href="/clients"
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">New Project Request</h1>
          <p className="text-gray-600 mt-2">Create a new design project</p>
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select design type</option>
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {errors.deadline && (
                <p className="text-red-600 text-sm mt-1">{errors.deadline.message}</p>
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Additional notes about the project... (optional)"
            />
          </div>
        </div>

        {/* File Upload */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Files</h2>
          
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

          {/* Uploaded Files */}
          {uploadedFiles.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Uploaded Files:</h3>
              <div className="space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <span className="text-sm text-gray-600">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Link
            href="/clients"
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Creating...' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  )
} 