# Qaза Namaz - Prayer Debt Calculator

Islamic prayer debt calculator - Track and manage missed obligatory prayers with AI-powered repayment schedules.

## Features

- 📊 **Accurate Calculation** - Calculate missed prayers from Bulugh with Islamic calendar precision
- 📅 **Smart Scheduling** - AI-powered repayment plans tailored to your capacity and lifestyle
- 📱 **Prayer Tracker** - Track daily prayers with calendar visualization and statistics
- 🚫 **Exclusions Management** - Handle Haid, Nifas, and Safar periods
- 📈 **Statistics & Analytics** - View your prayer completion history and progress
- 🤝 **Profile Management** - Customize your profile settings

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **UI**: shadcn/ui, Tailwind CSS
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ and npm/pnpm
- Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd prayer-debt-calculator
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Fill in your environment variables in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
```

5. Set up the database:
   - Go to your Supabase project
   - Navigate to SQL Editor
   - Run the SQL script from `scripts/001_create_tables.sql`

6. Run the development server:
```bash
npm run dev
# or
pnpm dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

### Option 1: Deploy via Vercel Dashboard

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [Vercel Dashboard](https://vercel.com)
3. Click "New Project"
4. Import your repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` (your Vercel URL)
6. Click "Deploy"

### Option 2: Deploy via Vercel CLI

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Add environment variables:
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
```

## Telegram Mini App Integration

This app is designed to work as a Telegram Mini App. To integrate:

1. **Create a Telegram Bot**:
   - Talk to [@BotFather](https://t.me/botfather) on Telegram
   - Create a new bot with `/newbot`
   - Get your bot token

2. **Configure Web App**:
   - Use `/newapp` command in BotFather
   - Set your Vercel deployment URL as the Web App URL
   - Example: `https://your-app.vercel.app`

3. **Update Environment Variables**:
   - Add `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` to your Vercel environment variables

4. **Telegram Web App SDK**:
   - The app automatically detects if it's running in Telegram
   - Uses Telegram Web App SDK for authentication and UI integration

## Database Schema

The application uses the following main tables:

- `profiles` - User profile information
- `prayer_tracker` - Daily prayer records
- `exclusions` - Exclusion periods (Haid, Nifas, Safar)
- `prayer_debt` - Calculated prayer debt
- `repayment_schedule` - Generated repayment schedules
- `social_shares` - Social sharing features (future)

See `scripts/001_create_tables.sql` for the complete schema.

## Project Structure

```
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Dashboard page
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── ...               # Feature components
├── lib/                   # Utility functions
│   ├── supabase/         # Supabase clients
│   ├── islamic-calendar.ts
│   └── prayer-calculator.ts
├── scripts/               # SQL scripts
└── public/               # Static assets
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key | Yes |
| `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` | Redirect URL for auth | Yes |
| `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` | Telegram bot username | No |

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is private and proprietary.

## Support

For issues and questions, please open an issue on GitHub.

