# Product Requirements Document: StudyStream

**Document Version:** 1.0
**Last Updated:** January 25, 2026
**Status:** In Development
**Product Name:** StudyStream

---

## 1. Executive Summary

### 1.1 Problem Statement

Students and professionals struggle to efficiently extract key information from lengthy PDFs and ebooks. Reading entire documents is time-consuming, and manually creating study notes, summaries, and quiz questions requires significant effort. Current solutions either provide basic text extraction without intelligent summarization or require manual note-taking.

### 1.2 Product Vision

StudyStream is an AI-powered study companion that transforms PDFs and ebooks into actionable study materials. Using Anthropic's Claude AI, the platform automatically generates SparkNotes-style summaries, key insights, takeaways, and quiz questions - allowing users to choose exactly what they need for effective learning.

### 1.3 Business Objectives

- Reduce study preparation time by 70% through AI-powered content generation
- Provide personalized, customizable study materials from any document
- Create an engaging, modern learning experience with liquid glass UX design
- Enable efficient knowledge extraction from academic and professional materials

---

## 2. Target Users

### 2.1 Primary Personas

**College Student (Primary)**
- **Needs**: Quick summaries of textbook chapters, study guides, quiz preparation
- **Pain Points**: Too many reading assignments, limited time, difficulty identifying key concepts
- **Goals**: Ace exams with less reading time, understand complex topics faster

**Graduate Student / Researcher**
- **Needs**: Extract insights from academic papers, identify key findings quickly
- **Pain Points**: Volume of research papers to review, complex technical content
- **Goals**: Efficiently review literature, identify relevant research

**Professional / Lifelong Learner**
- **Needs**: Learn from business books, technical documentation, industry reports
- **Pain Points**: Limited time for professional development, information overload
- **Goals**: Stay current in their field, extract actionable insights quickly

**High School Student**
- **Needs**: Study guides for assigned readings, test preparation materials
- **Pain Points**: Difficulty comprehending dense texts, preparing for exams
- **Goals**: Better grades, improved understanding of course materials

---

## 3. Core Features

### 3.1 Document Upload & Processing

**Feature: Multi-Format Document Upload**
- **Supported Formats**: PDF, EPUB, DOCX, TXT
- **Upload Methods**:
  - Drag-and-drop interface
  - File browser selection
  - Maximum file size: 50MB per document
- **Processing**: Automatic text extraction and parsing
- **Validation**: File type checking, size limits, text extraction success verification

**Feature: Document Library**
- **Organization**: Grid or list view of uploaded documents
- **Metadata Display**: Title, upload date, file type, page count
- **Actions**: View, regenerate content, delete
- **Search**: Find documents by title or content

### 3.2 AI Content Generation

**Feature: Customizable Content Type Selection**

Users can select (via checkboxes) which content types to generate:

1. **Summary (SparkNotes Style)**
   - Concise overview of the entire document
   - Key points highlighted
   - Chapter-by-chapter breakdown for longer documents
   - Length: 10-20% of original content
   - Format: Structured markdown with headings

2. **Key Insights**
   - 5-10 most important concepts or ideas
   - Deeper analysis of significant themes
   - Connections between concepts
   - Format: Bullet points with explanations

3. **Main Takeaways**
   - Actionable conclusions from the document
   - Practical applications
   - "What you should remember" format
   - Format: Numbered list (5-8 items)

4. **Quiz Questions**
   - Multiple choice questions (10-20 questions)
   - True/False questions
   - Short answer prompts
   - Difficulty levels: Easy, Medium, Hard
   - Answer key included
   - Format: Structured Q&A format

**Feature: AI Processing with Claude**
- **Model**: Anthropic Claude 3.5 Sonnet (or latest)
- **Context**: Send full document text or chunked for long documents
- **Prompts**: Optimized prompts for each content type
- **Streaming**: Real-time generation with progress indicators
- **Error Handling**: Retry logic, fallback responses

### 3.3 Content Display & Interaction

**Feature: Generated Content Viewer**
- **Tabs**: Separate tabs for each generated content type
- **Formatting**: Rich markdown rendering with syntax highlighting
- **Actions**:
  - Copy to clipboard
  - Download as PDF/Markdown
  - Regenerate specific section
  - Share (future feature)
- **Persistence**: Save all generated content to database

**Feature: Interactive Quiz Mode**
- **Quiz Taking**: Interactive quiz interface with answer selection
- **Scoring**: Automatic grading with results summary
- **Review**: Show correct answers with explanations
- **Retake**: Allow unlimited attempts

---

## 4. User Experience & Design

### 4.1 Design Philosophy: Liquid Glass UX

**Visual Style:**
- **Glassmorphism**: Frosted glass effect with backdrop blur
- **Light Blue Color Palette**:
  - Primary: Sky blue (#0ea5e9)
  - Accent: Light cyan (#38bdf8)
  - Background: Soft blue gradient (#f0f9ff to #e0f2fe)
- **Transparency**: Semi-transparent cards with subtle borders
- **Shadows**: Soft, elevated shadows for depth
- **Blur**: Backdrop filter blur for glass effect

**Typography:**
- Clean, modern sans-serif fonts
- High contrast for readability
- Generous spacing

**Interactions:**
- Smooth animations and transitions
- Micro-interactions on hover/click
- Loading states with shimmer effects
- Progress indicators during AI generation

### 4.2 Key User Flows

**Flow 1: Upload and Generate Study Materials**
1. User lands on dashboard
2. Clicks "Upload Document" or drops file
3. File uploads with progress bar
4. Document appears in library
5. User clicks "Generate Content"
6. Checkbox modal appears with content type options
7. User selects desired content types (Summary, Insights, Takeaways, Quiz)
8. User clicks "Generate"
9. AI processing begins with animated progress
10. Generated content appears in tabs
11. User reviews, copies, or downloads content

**Flow 2: Take a Quiz**
1. User opens document with generated quiz
2. Clicks "Quiz" tab
3. Clicks "Start Quiz"
4. Answers questions one by one
5. Submits quiz
6. Views score and correct answers
7. Reviews explanations
8. Option to retake

**Flow 3: Browse Document Library**
1. User views grid of uploaded documents
2. Searches or filters documents
3. Clicks on document to view details
4. Views previously generated content
5. Regenerates content if needed

---

## 5. Technical Requirements

### 5.1 Frontend

**Framework & Libraries:**
- Next.js 14 (App Router)
- TypeScript
- React 18
- Tailwind CSS (glassmorphism utilities)
- shadcn/ui components
- Radix UI primitives
- TanStack Query (data fetching)
- Zustand (state management)
- React Dropzone (file upload)
- React Markdown (content display)

**Key Pages:**
- `/` - Landing page (public)
- `/dashboard` - Document library (authenticated)
- `/document/[id]` - Document detail and generated content (authenticated)
- `/auth/signin` - Google OAuth sign-in

### 5.2 Backend & Database

**Database (PostgreSQL + Drizzle ORM):**

```typescript
// Schema
users (
  id: uuid,
  email: string,
  name: string,
  image: string,
  created_at: timestamp
)

documents (
  id: uuid,
  user_id: uuid (FK),
  title: string,
  file_path: string,
  file_type: enum ['pdf', 'epub', 'docx', 'txt'],
  file_size: integer,
  page_count: integer,
  text_content: text,
  uploaded_at: timestamp
)

generated_content (
  id: uuid,
  document_id: uuid (FK),
  content_type: enum ['summary', 'insights', 'takeaways', 'quiz'],
  content: jsonb,
  model: string,
  tokens_used: integer,
  generated_at: timestamp
)

quiz_attempts (
  id: uuid,
  user_id: uuid (FK),
  content_id: uuid (FK),
  score: integer,
  total_questions: integer,
  answers: jsonb,
  completed_at: timestamp
)

// NextAuth tables
accounts
sessions
verification_tokens
```

**API Routes (Next.js Server Actions & Route Handlers):**
- `POST /api/upload` - Upload document
- `POST /api/extract` - Extract text from document
- `POST /api/generate` - Generate AI content
- `GET /api/documents` - Get user's documents
- `GET /api/documents/[id]` - Get document details
- `DELETE /api/documents/[id]` - Delete document
- `POST /api/quiz/submit` - Submit quiz attempt

### 5.3 AI Integration (Anthropic Claude)

**API Configuration:**
- SDK: `@anthropic-ai/sdk`
- Model: Claude 3.5 Sonnet (`claude-3-5-sonnet-20241022`)
- Max tokens: 4096 per request
- Temperature: 0.3 (consistent, focused outputs)
- System prompts: Optimized for each content type

**Prompt Examples:**

*Summary Prompt:*
```
You are an expert educator creating SparkNotes-style summaries.
Analyze this document and create a concise, well-structured summary that:
- Captures all main ideas and themes
- Uses clear section headings
- Highlights key concepts
- Is 10-20% the length of the original

Document:
{document_text}
```

*Insights Prompt:*
```
Analyze this document and extract 5-10 key insights that represent
the most important concepts, themes, and ideas. For each insight:
- Explain why it's significant
- Provide context
- Connect it to broader themes

Document:
{document_text}
```

*Quiz Prompt:*
```
Create a comprehensive quiz based on this document with:
- 15 multiple choice questions (4 options each)
- 5 true/false questions
- Mix of difficulty levels (easy, medium, hard)
- Include correct answers and brief explanations

Document:
{document_text}
```

### 5.4 File Processing

**PDF Processing:**
- Library: `pdf-parse`
- Extract text content
- Detect page count
- Handle multi-column layouts
- Error handling for encrypted/scanned PDFs

**EPUB Processing:**
- Library: `epub2`
- Extract HTML content
- Strip formatting
- Concatenate chapters

**DOCX Processing:**
- Library: `mammoth`
- Convert to plain text
- Preserve basic structure

**Text Extraction Pipeline:**
1. Accept uploaded file
2. Detect file type
3. Route to appropriate parser
4. Extract text content
5. Clean and normalize text
6. Store in database
7. Return success/error

### 5.5 Authentication

**NextAuth.js v5 (Auth.js):**
- Provider: Google OAuth 2.0
- Session strategy: JWT
- Drizzle adapter for database sessions
- Protected routes with middleware
- User profile management

**Environment Variables Required:**
```
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
NEXTAUTH_SECRET
NEXTAUTH_URL
```

---

## 6. Non-Functional Requirements

### 6.1 Performance
- Document upload: < 5 seconds for 10MB file
- Text extraction: < 10 seconds for 100-page PDF
- AI generation: 30-90 seconds depending on content type
- Page load time: < 2 seconds
- API response time: < 500ms (non-AI endpoints)

### 6.2 Scalability
- Support 1000+ concurrent users
- Handle documents up to 50MB
- Store unlimited documents per user (with pagination)
- Efficient text extraction for 500+ page documents

### 6.3 Security
- Secure file storage (encrypted at rest)
- User isolation (documents only accessible by owner)
- Input validation and sanitization
- Rate limiting on AI generation
- HTTPS only

### 6.4 Usability
- Mobile responsive (works on tablets)
- Accessible (WCAG 2.1 AA)
- Intuitive interface requiring no tutorial
- Fast, responsive interactions

---

## 7. Success Metrics

### 7.1 User Engagement
- Average documents uploaded per user: > 5
- Content generation success rate: > 95%
- Quiz completion rate: > 60%
- Daily active users (DAU)
- Weekly active users (WAU)

### 7.2 Performance Metrics
- Content generation accuracy (measured by user satisfaction)
- Average time savings vs. manual note-taking
- User retention (7-day, 30-day)

### 7.3 Quality Metrics
- Generated content quality rating (user feedback)
- AI generation error rate: < 2%
- Document processing failure rate: < 5%

---

## 8. Implementation Phases

### Phase 1: MVP (Weeks 1-2)
- ✅ Project setup (Next.js, Drizzle, Tailwind)
- ✅ Google OAuth authentication
- ✅ Database schema and migrations
- ✅ Basic UI with glassmorphism design
- ✅ PDF upload and text extraction
- ✅ Claude API integration
- ✅ Summary generation only
- ✅ Basic document library
- ✅ Deploy to production

### Phase 2: Full Features (Weeks 3-4)
- ✅ All content types (Insights, Takeaways, Quiz)
- ✅ Content type selection checkboxes
- ✅ Interactive quiz mode with scoring
- ✅ EPUB and DOCX support
- ✅ Download generated content
- ✅ Improved error handling
- ✅ Loading states and animations

### Phase 3: Enhancement (Weeks 5-6)
- ✅ Search and filter documents
- ✅ Regenerate specific content sections
- ✅ User profile and settings
- ✅ Usage analytics dashboard
- ✅ Share generated content (public links)
- ✅ Mobile optimizations

### Phase 4: Advanced Features (Future)
- Collaborative study groups
- Flashcard generation
- Spaced repetition system
- Audio summaries (text-to-speech)
- Annotation and highlighting
- Export to Anki, Notion, etc.
- Browser extension for web articles

---

## 9. Open Questions

1. **File Storage**: Use AWS S3, Cloudflare R2, or Vercel Blob?
2. **Rate Limiting**: How many AI generations per user per day?
3. **Pricing Model**: Free tier limits? Premium features?
4. **Content Sharing**: Allow public sharing of generated content?
5. **Document Retention**: Delete documents after X days of inactivity?
6. **Multi-language**: Support non-English documents?
7. **Collaboration**: Allow multiple users to access same document?

---

## 10. Future Enhancements

- **AI Tutor Chat**: Ask questions about the document
- **Flashcards**: Auto-generate Anki-style flashcards
- **Concept Maps**: Visual knowledge graphs
- **Study Plans**: AI-generated study schedules
- **Progress Tracking**: Track quiz scores over time
- **Mobile Apps**: Native iOS/Android apps
- **OCR**: Extract text from scanned PDFs
- **YouTube Integration**: Generate notes from video transcripts
- **Notion Integration**: Export to Notion databases
- **Team Plans**: For schools and organizations

---

## 11. Design Mockups (Liquid Glass UX)

### 11.1 Color Palette
```css
Primary: #0ea5e9 (Sky Blue)
Primary Light: #38bdf8
Primary Dark: #0284c7
Background: Linear gradient (#f0f9ff → #e0f2fe)
Glass: rgba(255, 255, 255, 0.1) with backdrop-blur(10px)
Text: #0c4a6e (Dark Blue)
Text Secondary: #075985
Border: rgba(14, 165, 233, 0.2)
Shadow: rgba(14, 165, 233, 0.1)
```

### 11.2 Component Styles

**Glass Card:**
```css
background: rgba(255, 255, 255, 0.7)
backdrop-filter: blur(10px)
border: 1px solid rgba(255, 255, 255, 0.3)
border-radius: 16px
box-shadow: 0 8px 32px rgba(14, 165, 233, 0.1)
```

**Button (Primary):**
```css
background: linear-gradient(135deg, #0ea5e9, #38bdf8)
color: white
padding: 12px 24px
border-radius: 12px
box-shadow: 0 4px 16px rgba(14, 165, 233, 0.3)
transition: all 0.3s ease
hover: transform: translateY(-2px), shadow: 0 6px 20px
```

---

## 12. Competitive Analysis

| Feature | StudyStream | Quizlet | Notion AI | ChatGPT |
|---------|------------|---------|-----------|---------|
| PDF Upload | ✅ | ❌ | ✅ | ❌ (paid) |
| Auto Summaries | ✅ | ❌ | ✅ | Manual |
| Quiz Generation | ✅ | Manual | ❌ | Manual |
| Customizable Output | ✅ | ❌ | Limited | ✅ |
| Beautiful UX | ✅ | ✅ | ✅ | ❌ |
| Free Tier | ✅ | ✅ | Limited | Limited |

**Differentiators:**
1. **Specialized for study materials** - Not a general AI chat tool
2. **Customizable content types** - User chooses what to generate
3. **Liquid glass design** - Modern, engaging aesthetic
4. **All-in-one platform** - Upload → Generate → Study → Quiz
5. **Claude AI** - High-quality, accurate summaries

---

## 13. Technical Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js Frontend                      │
│  (Glassmorphism UI, React Components, Tailwind CSS)     │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│              Next.js API Routes & Server Actions         │
│         (Upload, Extract, Generate, Auth)                │
└───┬──────────┬──────────┬─────────────┬────────────────┘
    │          │          │             │
┌───▼────┐ ┌──▼────┐ ┌───▼──────┐ ┌───▼──────────┐
│        │ │       │ │          │ │              │
│Drizzle │ │ PDF   │ │Anthropic │ │   NextAuth   │
│  ORM   │ │Parse  │ │ Claude   │ │   (Google)   │
│        │ │EPUB2  │ │   API    │ │              │
└───┬────┘ │Mammoth│ └──────────┘ └──────────────┘
    │      └───────┘
┌───▼────────────────┐
│  PostgreSQL DB     │
│  (Users, Docs,     │
│   Generated)       │
└────────────────────┘
```

---

## 14. Glossary

- **SparkNotes**: Brief study guide summarizing key points
- **Liquid Glass**: UI design style using glassmorphism effects
- **Drizzle**: TypeScript ORM for SQL databases
- **Claude**: Anthropic's AI language model
- **EPUB**: Electronic publication format for ebooks
- **Glassmorphism**: Design trend using frosted glass aesthetic

---

**Document Status**: Ready for Development
**Next Steps**: Begin Phase 1 implementation
