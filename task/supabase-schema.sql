-- Create the projects table
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name TEXT NOT NULL,
  design_type TEXT NOT NULL,
  inspiration_link TEXT,
  deadline DATE NOT NULL,
  status_work TEXT NOT NULL DEFAULT 'Ongoing',
  status_payment TEXT NOT NULL DEFAULT 'Not Paid',
  drive_link TEXT,
  is_complete BOOLEAN DEFAULT FALSE,
  completion_image TEXT,
  uploaded_files JSONB DEFAULT '[]',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_projects_deadline ON projects(deadline);
CREATE INDEX idx_projects_status_work ON projects(status_work);
CREATE INDEX idx_projects_status_payment ON projects(status_payment);
CREATE INDEX idx_projects_is_complete ON projects(is_complete);
CREATE INDEX idx_projects_created_at ON projects(created_at);

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create a trigger to automatically update the updated_at column
CREATE TRIGGER update_projects_updated_at 
    BEFORE UPDATE ON projects 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (you can modify these based on your authentication needs)
CREATE POLICY "Allow public read access" ON projects
    FOR SELECT USING (true);

CREATE POLICY "Allow public insert access" ON projects
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update access" ON projects
    FOR UPDATE USING (true);

CREATE POLICY "Allow public delete access" ON projects
    FOR DELETE USING (true);

-- Create storage bucket for project files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('project-files', 'project-files', true);

-- Create storage policies
CREATE POLICY "Allow public read access" ON storage.objects
    FOR SELECT USING (bucket_id = 'project-files');

CREATE POLICY "Allow public insert access" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'project-files');

CREATE POLICY "Allow public update access" ON storage.objects
    FOR UPDATE USING (bucket_id = 'project-files');

CREATE POLICY "Allow public delete access" ON storage.objects
    FOR DELETE USING (bucket_id = 'project-files');

-- Insert some sample data for testing
INSERT INTO projects (client_name, design_type, inspiration_link, deadline, status_work, status_payment, drive_link, notes) VALUES
('Acme Corporation', 'Logo', 'https://dribbble.com/tags/logo', '2024-02-15', 'Ongoing', 'Not Paid', 'https://drive.google.com/drive/folders/123', 'Need modern, minimalist logo design'),
('TechStart Inc', 'T-Shirt', 'https://pinterest.com/search/pins/?q=tshirt%20design', '2024-02-20', 'Complete', 'Paid', 'https://drive.google.com/drive/folders/456', 'Company event t-shirt design'),
('Local Restaurant', 'Banner', 'https://behance.net/search/projects?search=banner', '2024-02-10', 'Stuck', 'Partial', 'https://drive.google.com/drive/folders/789', 'Outdoor banner for grand opening'),
('StartupXYZ', 'Business Card', 'https://dribbble.com/tags/business%20card', '2024-02-25', 'Needs Revision', 'Not Paid', 'https://drive.google.com/drive/folders/101', 'Professional business card design'),
('Event Planner Co', 'Flyer', 'https://pinterest.com/search/pins/?q=flyer%20design', '2024-02-18', 'Ongoing', 'Not Paid', 'https://drive.google.com/drive/folders/202', 'Event promotion flyer'); 