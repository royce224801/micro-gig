# Micro-Gig Platform

A production-grade micro-internship platform built with Next.js 14, featuring a modern dark-mode UI with glassmorphism effects.

## Tech Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Styling**: Tailwind CSS with custom "Stormy Morning" theme
- **Animations**: Framer Motion
- **Backend**: Supabase (PostgreSQL)
- **Icons**: Lucide React

## Color Palette (Stormy Morning)

| Color | Hex | Usage |
|-------|-----|-------|
| Primary | `#6A89A7` | Muted Steel Blue - Panels/cards with glassmorphism |
| Secondary | `#BDDDFC` | Light Ice Blue - Primary text and highlights |
| Accent | `#88BDF2` | Vibrant Sky Blue - CTAs and glowing active states |
| Background | `#384959` | Deep Slate - Main background |

## Features

### Student Dashboard
- **Bento Grid Layout** with animated components
- **Smart Matchmaking Feed** - AI-matched opportunities with match percentage
- **Radial Progress Chart** - Animated task completion tracking
- **Global Leaderboard** - Top performers from materialized view

### Company Dashboard
- **Pending Approvals Table** - Review student submissions
- **Animated Row Removal** - Smooth slide-out on approval
- **Review Modal** - Star rating and feedback system
- **Stats Overview** - Active projects, completed gigs, spending

### Certificate View
- **3D Card Effect** - Mouse-tracking tilt animation
- **Glare Effect** - Premium certificate presentation
- **Verification Badge** - Blockchain-verified display
- **Share/Download** - Easy certificate sharing

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Supabase**:
   Copy `.env.local.example` to `.env.local` and add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Database Schema

The platform uses these core tables:
- `users` - Authentication
- `student_profiles` / `company_profiles` - User details
- `micro_internships` - Gig listings
- `applications` - Student applications
- `assignments` - Active work assignments
- `progress_tracker` - Task completion tracking
- `certificates` - Earned certificates
- `reviews` - Ratings and feedback
- `messages` - Communication

### RPC Functions
- `GetMatchScore(student_id, internship_id)` - AI matching score
- `GetUserTrustScore(user_id)` - User reputation score

### Materialized Views
- `mv_global_student_leaderboard` - Top performers ranking

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── student/
│   │   ├── dashboard/page.tsx      # Student dashboard
│   │   └── certificates/page.tsx   # Certificates list
│   ├── company/
│   │   └── dashboard/page.tsx      # Company dashboard
│   └── certificate/
│       └── [id]/page.tsx           # Certificate view
├── components/
│   ├── ui/                         # Reusable UI components
│   ├── auth/                       # Authentication components
│   └── layout/                     # Layout components
├── lib/
│   ├── supabase.ts                 # Supabase client & helpers
│   └── utils.ts                    # Utility functions
└── types/
    └── database.ts                 # TypeScript types
```

## Animation Guidelines

All animations use Framer Motion with spring physics:
```typescript
transition={{
  type: "spring",
  stiffness: 100,
  damping: 15,
}}
```

## License

MIT
