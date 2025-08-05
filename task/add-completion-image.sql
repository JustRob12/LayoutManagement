-- Add completion_image column to existing projects table
-- Run this command if you already have a projects table without the completion_image column

ALTER TABLE projects ADD COLUMN completion_image TEXT;

-- This command adds the completion_image column to store the URL of the uploaded completion image
-- The column will be NULL by default for existing projects 