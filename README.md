# Carcode CMS - Multi-Channel Content Management System

A comprehensive, AI-powered content management system for streamlining content creation, scheduling, approval, and tracking across multiple marketing channels.

## Features

- **Multi-Channel Publishing**: Blog posts, social media, YouTube, email, and more
- **AI-Powered Content Generation**: Leverage GPT-4 and Claude for content creation and optimization
- **Workflow & Approvals**: Multi-stage approval workflows with team collaboration
- **Content Calendar**: Visual scheduling with drag-and-drop functionality
- **Analytics Dashboard**: Real-time insights and performance tracking
- **API & Webhook Integration**: Connect with external platforms and services
- **Rich Text Editor**: Professional content editing with media management

## Tech Stack

### Frontend
- **Next.js 14+** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Accessible component library
- **TanStack Query** - Data fetching and caching
- **Zustand** - State management

### Backend
- **NestJS** - Node.js framework with TypeScript
- **Prisma** - Next-generation ORM
- **GraphQL** - API query language
- **BullMQ** - Background job processing

### Database & Infrastructure
- **PostgreSQL 15+** - Primary database
- **Redis 7** - Caching and job queues
- **Meilisearch** - Full-text search engine
- **S3/R2** - File storage

### AI & Integrations
- **OpenAI API** - GPT-4 for content generation
- **Anthropic Claude** - Alternative AI provider
- **Social Media APIs** - Twitter, LinkedIn, Facebook, Instagram
- **Analytics APIs** - Google Analytics, platform-specific analytics

## Project Structure

```
carcode/
├── apps/
│   ├── web/          # Next.js frontend application
│   └── api/          # NestJS backend API
├── packages/
│   ├── db/           # Prisma schema and database client
│   ├── shared/       # Shared types and utilities
│   └── config/       # Shared configuration
├── docs/             # Documentation
└── scripts/          # Utility scripts
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm 10+
- Docker and Docker Compose (for local development)
- Git

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/carcode.git
cd carcode
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start local services (PostgreSQL, Redis, Meilisearch)**

```bash
docker-compose up -d
```

5. **Set up the database**

```bash
npm run db:generate
npm run db:migrate
```

6. **Start development servers**

```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- PgAdmin: http://localhost:5050
- Redis Insight: http://localhost:5540
- Meilisearch: http://localhost:7700

## Development

### Database Management

```bash
# Generate Prisma Client
npm run db:generate

# Create a new migration
npm run db:migrate

# Open Prisma Studio
npm run db:studio

# Reset database (caution: deletes all data)
cd packages/db && npx prisma migrate reset
```

### Running Tests

```bash
# Run all tests
npm test

# Run specific app tests
cd apps/api && npm test
cd apps/web && npm test
```

### Linting & Formatting

```bash
# Lint all packages
npm run lint

# Format code
npm run format
```

## Environment Variables

Key environment variables required:

- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `NEXTAUTH_SECRET` - Secret for NextAuth.js
- `OPENAI_API_KEY` - OpenAI API key for AI features
- `S3_*` - S3/R2 configuration for file storage

See `.env.example` for complete list.

## Architecture

### Database Schema

The system uses PostgreSQL with the following core entities:

- **Users & Teams**: Multi-tenant user management
- **Content**: Flexible content storage with versioning
- **Workflow**: Approval and task management
- **Calendar**: Scheduling and publishing
- **AI**: AI generation tracking
- **Integrations**: External API connections
- **Analytics**: Performance metrics

See `packages/db/prisma/schema.prisma` for full schema.

### API Design

The backend exposes both GraphQL and REST APIs:

- **GraphQL** (Primary): `/graphql` - Main API for frontend
- **REST**: `/api/v1/*` - Public API and webhooks

### Authentication

Authentication is handled by NextAuth.js with:

- Email/password authentication
- OAuth providers (Google, GitHub)
- JWT tokens with refresh
- Role-based access control (RBAC)

## Deployment

### Production Build

```bash
# Build all apps
npm run build

# Build specific app
cd apps/web && npm run build
cd apps/api && npm run build
```

### Deployment Targets

- **Frontend**: Vercel (recommended) or any Node.js host
- **Backend**: Railway, Render, or AWS/GCP
- **Database**: Neon, Supabase, or managed PostgreSQL
- **Redis**: Upstash Redis or managed Redis

## Documentation

- [Product Requirements Document](docs/content-management-system-prd.md)
- [Architecture Guide](docs/architecture/) (coming soon)
- [API Documentation](docs/api/) (coming soon)
- [Deployment Guide](docs/deployment/) (coming soon)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is proprietary and confidential.

## Support

For questions or support, please contact the development team or create an issue.

---

Built with ❤️ by the Carcode team
