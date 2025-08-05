# Client Management & Scheduler System

A full-stack client management and scheduler system built with Next.js (App Router) and Supabase. This system allows you to manage client requests for designs like T-shirts, tarpaulins, logos, and more.

## Features

- **Dashboard**: Overview with statistics and recent projects
- **Client List**: Searchable and filterable project list with pagination
- **New Request Form**: Create new projects with file uploads
- **Project Details**: View and edit project information
- **Calendar View**: Visual calendar showing project deadlines
- **File Management**: Upload and manage project files using Supabase Storage
- **Real-time Search**: Search projects by client name or design type
- **Advanced Filtering**: Filter by design type, work status, payment status, and completion status
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: Next.js 15 with App Router
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Storage)
- **Form Handling**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **UI Components**: Custom components with Tailwind CSS

## Database Schema

The system uses a single `projects` table with the following fields:

- `id` (UUID, Primary Key)
- `client_name` (Text, Required)
- `design_type` (Text, Required)
- `inspiration_link` (Text, Optional)
- `deadline` (Date, Required)
- `status_work` (Text, Required) - Ongoing, Stuck, Needs Revision, Complete
- `status_payment` (Text, Required) - Paid, Not Paid, Partial
- `drive_link` (Text, Optional)
- `is_complete` (Boolean, Default: false)
- `uploaded_files` (JSONB, Default: [])
- `notes` (Text, Optional)
- `created_at` (Timestamp)
- `updated_at` (Timestamp)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd task
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to your project settings and copy the URL and anon key
3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

### 3. Set up the Database

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Run the SQL commands from `supabase-schema.sql` to create the table and sample data

### 4. Set up Storage

1. In your Supabase dashboard, go to Storage
2. Create a new bucket called `project-files`
3. Set the bucket to public
4. The storage policies are already included in the SQL schema

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
src/
├── app/
│   ├── page.js                 # Dashboard
│   ├── clients/page.js         # Client List
│   ├── new-request/page.js     # New Request Form
│   ├── project/[id]/page.js    # Project Details
│   └── calendar/page.js        # Calendar View
├── components/
│   └── Navigation.js           # Main navigation
├── lib/
│   └── supabase.js             # Supabase client configuration
└── types/
    └── index.js                # Constants and types
```

## Key Features Explained

### Dashboard
- Shows statistics for total, ongoing, complete, and overdue projects
- Displays payment status breakdown
- Lists recent projects with quick access

### Client List
- Advanced search and filtering capabilities
- Pagination for large datasets
- Real-time filtering by multiple criteria
- Quick actions for viewing and editing projects

### New Request Form
- Form validation using Zod
- File upload to Supabase Storage
- Progress tracking for uploads
- Optimistic UI updates

### Project Details
- Inline editing capabilities
- File management and downloads
- Status tracking and updates
- Deadline monitoring with overdue alerts

### Calendar View
- Monthly calendar layout
- Visual project indicators
- Date selection for detailed view
- Upcoming and overdue project lists

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

Make sure to set these in your deployment platform:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Customization

### Adding New Design Types

Edit `src/types/index.js` to add new design types:

```javascript
export const DESIGN_TYPES = [
  'T-Shirt',
  'Polo',
  'Logo',
  'Tarpaulin',
  'Banner',
  'Sticker',
  'Business Card',
  'Flyer',
  'Your New Type',  // Add here
  'Other'
]
```

### Modifying Status Options

Update the status arrays in `src/types/index.js`:

```javascript
export const STATUS_WORK = [
  'Ongoing',
  'Stuck',
  'Needs Revision',
  'Complete',
  'Your New Status'  // Add here
]
```

## Security Considerations

- The current setup allows public access to all data
- For production use, implement proper authentication
- Consider adding user roles and permissions
- Implement proper CORS policies
- Add rate limiting for API calls

## Performance Optimizations

- Database indexes are created for common queries
- Pagination is implemented for large datasets
- Images are optimized through Supabase Storage
- Client-side caching for better UX

## Troubleshooting

### Common Issues

1. **Supabase connection errors**: Check your environment variables
2. **File upload failures**: Ensure storage bucket is properly configured
3. **Database errors**: Verify the SQL schema has been executed
4. **Build errors**: Make sure all dependencies are installed

### Getting Help

- Check the Supabase documentation for database issues
- Review Next.js documentation for routing problems
- Check the browser console for JavaScript errors

## License

This project is open source and available under the MIT License.
