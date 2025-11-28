# SaveStreak - Gamified Personal Finance Application

## Overview
SaveStreak is a gamified personal finance web application that transforms saving money into an engaging, competitive experience. Users can track expenses with mandatory notes, receive AI-powered spending analysis, deposit into a virtual piggy bank for rewards, and compete on global leaderboards.

## Technology Stack
- **Frontend**: React with TypeScript, Tailwind CSS, Shadcn UI components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based with Passport.js (username/password)
- **AI**: OpenAI GPT-5 for spending analysis and recommendations

## Project Structure
```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── ui/         # Shadcn UI components
│   │   │   ├── app-sidebar.tsx
│   │   │   ├── theme-provider.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── hooks/          # Custom React hooks
│   │   │   ├── use-auth.tsx
│   │   │   └── use-toast.ts
│   │   ├── lib/            # Utilities
│   │   │   ├── queryClient.ts
│   │   │   ├── protected-route.tsx
│   │   │   └── utils.ts
│   │   ├── pages/          # Page components
│   │   │   ├── auth-page.tsx
│   │   │   ├── dashboard-page.tsx
│   │   │   ├── transactions-page.tsx
│   │   │   ├── piggy-bank-page.tsx
│   │   │   ├── leaderboard-page.tsx
│   │   │   ├── achievements-page.tsx
│   │   │   └── insights-page.tsx
│   │   ├── App.tsx
│   │   └── index.css       # Global styles with SaveStreak theme
│   └── index.html
├── server/                 # Backend Express server
│   ├── auth.ts             # Authentication setup
│   ├── db.ts               # Database connection
│   ├── openai.ts           # OpenAI integration
│   ├── routes.ts           # API routes
│   ├── storage.ts          # Database operations
│   └── index.ts            # Server entry point
├── shared/                 # Shared types and schemas
│   └── schema.ts           # Drizzle schemas and Zod validators
└── design_guidelines.md    # UI/UX design specifications
```

## Database Schema
- **users**: User accounts with score, streak, and activity tracking
- **transactions**: Expense/income records with categories and notes
- **piggy_bank**: User savings with balance, deposits, and rewards
- **piggy_deposits**: Deposit history
- **user_achievements**: Earned achievement badges
- **ai_analysis**: Cached AI spending analyses

## API Endpoints
- `POST /api/register` - Create new user account
- `POST /api/login` - Authenticate user
- `POST /api/logout` - End session
- `GET /api/user` - Get current user
- `GET /api/transactions` - List user transactions
- `POST /api/transactions` - Create transaction
- `GET /api/piggy-bank` - Get piggy bank balance
- `POST /api/piggy-bank/deposit` - Add deposit
- `GET /api/piggy-bank/deposits` - List deposits
- `GET /api/achievements` - List user achievements
- `GET /api/leaderboard` - Global rankings
- `GET /api/ai-analysis` - Get latest AI analysis
- `POST /api/ai-analysis` - Generate new AI analysis

## Key Features
1. **Authentication**: Username/password with secure session management
2. **Transaction Tracking**: Record expenses/income with mandatory notes
3. **Piggy Bank**: Virtual savings with time-based rewards (0.1% daily)
4. **Gamification**: Points, streaks, achievements, and leaderboards
5. **AI Insights**: OpenAI-powered spending analysis and recommendations
6. **Dark Mode**: Full light/dark theme support

## Design System
- **Primary Color**: Success Green (#2ECC71)
- **Secondary Color**: Trust Blue (#3498DB)
- **Accent Color**: Reward Gold (#F39C12)
- **Fonts**: Poppins (headings), Inter (body)

## Running the Application
The app runs with `npm run dev` which starts both Express backend and Vite dev server on port 5000.

## Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key
- `OPENAI_API_KEY` - OpenAI API key for AI features
