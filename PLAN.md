# Family Movie Night Voting App - Technical Plan

## Tech Stack
- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** SQLite (with Prisma ORM)
- **Movie Data:** TMDB API

## Project Structure
```
TV_Movie_Select/
├── server/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   └── index.ts
│   └── package.json
├── shared/
│   └── types.ts
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
└── README.md
```

## Data Models

### Session
- `id` - UUID
- `createdAt` - timestamp
- `status` - active/inactive

### FamilyMember
- `id` - UUID
- `name` - string
- `avatar` - string (emoji)
- `sessionId` - UUID (foreign key)

### Movie
- `tmdbId` - string (unique)
- `title` - string
- `type` - 'movie' | 'series'
- `poster` - string (URL)
- `rating` - number
- `year` - number
- `genres` - string[]
- `synopsis` - string
- `trailer` - string (YouTube URL)

### Vote
- `id` - UUID
- `sessionId` - UUID (foreign key)
- `memberId` - UUID (foreign key)
- `movieId` - UUID (foreign key)
- `category` - 'next_movie' | 'next_series'
- `createdAt` - timestamp

## UI Layout

```
┌─────────────────────────────────────┐
│  Header: "Family Movie Night"       │
│  [New Session] [Results]            │
├─────────────────────────────────────┤
│  Tab: Next Movie | Next Series      │
├─────────────────────────────────────┤
│  Current Votes (Top 3-5)            │
│  ┌───┐ ┌───┐ ┌───┐                  │
│  │ 🎬 │ │ 🎬 │ │ 🎬 │                  │
│  │ 25%│ │ 20%│ │ 15%│                  │
│  └───┘ └───┘ └───┘                  │
├─────────────────────────────────────┤
│  Your Vote Area:                    │
│  [Search] OR [Select from above]    │
└─────────────────────────────────────┘
```

## API Endpoints

### Sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id` - Get session with votes

### Members
- `POST /api/members` - Register member (name + avatar)
- `GET /api/members/:sessionId` - Get all members in session

### Movies
- `GET /api/movies/search?q=` - Search TMDB
- `GET /api/movies/:tmdbId` - Get movie details
- `POST /api/movies` - Save movie to database

### Votes
- `POST /api/votes` - Submit vote
- `GET /api/votes/:sessionId` - Get all votes for session

## Implementation Phases

### Phase 1: Backend Setup
- Initialize Node.js + Express server
- Set up Prisma with SQLite
- Create schema.prisma with all models
- Implement session, member, and vote endpoints
- Add TMDB service for movie search

### Phase 2: Core Frontend
- Initialize React + TypeScript + Vite
- Set up Tailwind CSS
- Create member registration page (name + avatar selector)
- Build main voting page layout
- Display current votes with progress bars
- Implement tab switching (Movie vs Series)

### Phase 3: TMDB Integration
- Add TMDB API key configuration
- Implement movie search functionality
- Display search results with posters
- Allow voting on search results
- Cache popular movies to reduce API calls

### Phase 4: Polish & Deploy
- Responsive design for mobile/desktop
- Real-time vote updates (polling)
- Error handling and loading states
- Add .env configuration
- Setup deployment (Vercel/Railway)

## Key UX Decisions

### Avatars
Emoji selection: 🎭 🎬 🎮 ⚽ 🏀 🚀 🐱 🦊 🌟 💎 🎨 🎸 🏆 🍕 🎯

### Vote Visibility
- Real-time updates showing what others voted
- Percentage bars for each option
- Top 5 displayed prominently
- Click on existing vote to join it

### Mobile-First
- Touch-friendly buttons and cards
- Bottom navigation for mobile
- Optimized images for mobile data
- Responsive grid layouts

### TMDB API
- Free tier sufficient for family use
- Rate limiting handled with caching
- Fallback for failed requests

## Getting TMDB API Key
1. Go to https://www.themoviedb.org/
2. Sign up for free account
3. Go to Settings → API
4. Request API key (takes 2 minutes)
5. Store in `.env` as `TMDB_API_KEY`

## Environment Variables

### Server (.env)
```
PORT=5000
DATABASE_URL="./dev.db"
TMDB_API_KEY=your_key_here
CORS_ORIGIN=http://localhost:5173
```

### Client (.env)
```
VITE_API_URL=http://localhost:5000
VITE_TMDB_API_KEY=your_key_here
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/w500
```

## Progress

### Completed ✅
- ✅ Project directory structure created
- ✅ PLAN.md documentation created
- ✅ Server: Express setup with TypeScript
- ✅ Server: Prisma schema with 4 models (Session, FamilyMember, Movie, Vote)
- ✅ Server: API routes for sessions, members, movies, votes
- ✅ Server: TMDB integration (search, details, popular)
- ✅ Client: React + Vite + TypeScript setup
- ✅ Client: Tailwind CSS configuration
- ✅ Client: API service layer
- ✅ Client: TypeScript types (moved to /shared/types.ts for code reuse)
- ✅ Client: AvatarSelector component
- ✅ Client: MemberSetup component
- ✅ Client: MemberList component
- ✅ Client: MovieSearch component
- ✅ Client: VoteDisplay component
- ✅ Client: Main App with routing and state management
- ✅ Dependencies installed (server & client)
- ✅ Prisma migration completed
- ✅ Environment files configured
- ✅ Server: Fixed Prisma query error (removed `mode` parameter)
- ✅ Server: Fixed TMDB search null check error
- ✅ Server: Fixed sessions endpoint 404 error
- ✅ Client: Integrated MemberList with App.tsx state management
- ✅ Server: Added duplicate name validation (case-insensitive)

### Remaining ⏳
- ⏳ Configure real TMDB API key in `/server/.env`
- ⏳ Start both server and client
- ⏳ Test full user flow with member selection:
  - Create session
  - Register members
  - Refresh page to see member list
  - Select existing member to vote
- ⏳ Deploy to production environment

## Known Issues

### Sessions endpoint returns 404
- **Symptom:** `Cannot GET /api/sessions`
- **Location:** `/server/src/index.ts:22`
- **Action needed:** Verify routes are exported and imported correctly in index.ts

## Next Steps (After fixing sessions)
1. Fix sessions endpoint route issue
2. Configure TMDB API key
3. Start server: `cd server && npm run dev`
4. Start client: `cd client && npm run dev`
5. Test complete user flow:
   - Create new session
   - Register family members
   - Search for movies/series
   - Submit votes
   - View real-time vote updates
6. Deploy to production