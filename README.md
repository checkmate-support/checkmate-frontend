# Checkmate Arena - Frontend

Modern landing page built with Next.js 15, React 19, Framer Motion, and Tailwind CSS 4.

## Features

- Modern black theme with chess background
- Smooth animations with Framer Motion
- Mobile-first responsive design
- Glassmorphism effects
- Scroll reveal animations
- Interactive hover effects
- Waitlist email collection

## Tech Stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Framer Motion (animations)
- React Query (server state)
- Axios (API client)

## Getting Started

### Install Dependencies

```bash
pnpm install
```

### Run Development Server

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
pnpm run build
pnpm start
```

## Animation Features

### Hero Section
- Fade in title with stagger
- Scale animation for form
- Animated scroll indicator
- Background parallax effect

### Features Section
- Scroll reveal with stagger
- Card hover scale & glow
- Gradient overlay on hover
- Smooth transitions

### How It Works
- Sequential slide-in animation
- Interactive number badges
- Hover effects with rotation
- Status indicator with pulse

### Waitlist Form
- Input focus scale
- Button shine effect
- Success animation
- Error message slide

## Project Structure

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── providers.tsx
│   └── globals.css
├── components/
│   └── landing/
│       ├── Hero.tsx
│       ├── Features.tsx
│       ├── HowItWorks.tsx
│       ├── WaitlistForm.tsx
│       └── Footer.tsx
└── lib/
    └── api/
        ├── client.ts
        └── waitlist.ts
```

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

## Backend Integration

Backend API runs on port 3001. The frontend connects to:
- Waitlist API: `POST /api/waitlist`
- Health check: `GET /api/waitlist/count`

## Development

- Frontend: http://localhost:3000
- Backend: http://localhost:3001

## Performance

- Optimized images with Next.js Image
- Code splitting with dynamic imports
- Minimal bundle size
- Smooth 60fps animations

## License

Private - Checkmate Arena Team
