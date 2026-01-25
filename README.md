# StudyStream - AI-Powered Study Companion

Transform PDFs and ebooks into AI-generated summaries, insights, takeaways, and quiz questions.

## Features

- 📚 Upload PDFs, EPUB, and DOCX files
- 🤖 AI-powered content generation with Anthropic Claude
- ✨ Beautiful liquid glass UI design
- 📝 Generate summaries (SparkNotes style)
- 💡 Extract key insights and takeaways
- 📋 Auto-generate quiz questions
- ✅ Customizable content type selection
- 🎨 Light blue glassmorphism aesthetic

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: NextAuth.js v5 with Google OAuth
- **AI**: Anthropic Claude API
- **Styling**: Tailwind CSS with custom glassmorphism
- **Components**: Radix UI
- **State**: TanStack Query + Zustand
- **File Parsing**: pdf-parse, epub2, mammoth

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database
- Google OAuth credentials
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd carcode
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
- `DATABASE_URL`: PostgreSQL connection string
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: Google OAuth credentials
- `ANTHROPIC_API_KEY`: Anthropic API key
- `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`

4. Set up the database:
```bash
npm run db:push
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
/app                    # Next.js App Router pages
/components             # React components
  /ui                   # UI components (buttons, cards, etc.)
/lib                    # Utilities and libraries
  /db                   # Database schema and connection
/docs                   # Documentation and PRD
/public                 # Static assets
```

## Database Schema

- **users**: User accounts (NextAuth)
- **accounts**: OAuth provider data
- **sessions**: User sessions
- **documents**: Uploaded PDFs/ebooks
- **generated_content**: AI-generated summaries, insights, etc.
- **quiz_attempts**: User quiz scores and answers

## Features Roadmap

### Phase 1: MVP (Current)
- [x] Project setup
- [x] Database schema
- [x] Authentication with Google
- [x] Glassmorphism UI theme
- [ ] PDF upload
- [ ] Text extraction
- [ ] Summary generation
- [ ] Basic document library

### Phase 2: Full Features
- [ ] All content types (Insights, Takeaways, Quiz)
- [ ] Interactive quiz mode
- [ ] EPUB and DOCX support
- [ ] Content download

### Phase 3: Enhancement
- [ ] Document search
- [ ] Regenerate content
- [ ] User analytics
- [ ] Content sharing

## Design System

### Colors
- Primary: Sky Blue (#0ea5e9)
- Accent: Light Cyan (#38bdf8)
- Background: Gradient (#f0f9ff → #e0f2fe)

### Glassmorphism Effect
- Semi-transparent white backgrounds
- Backdrop blur filter
- Subtle borders and shadows
- Smooth animations

## License

Proprietary - All rights reserved

## Contributing

This is a private project. Contact the repository owner for contribution guidelines.

---

Built with ❤️ using Next.js and Claude AI
