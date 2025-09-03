# 🚀 Talaash-Chat Setup Guide

This guide will help you set up Talaash-Chat with user authentication, conversation history, and auto-summarization features.

## 📋 Prerequisites

- Node.js 18+ 
- npm or pnpm
- A Clerk account for authentication
- An OpenRouter API key

## 🔧 Environment Setup

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/imrofayel/Talaash-Chat.git
cd Talaash-Chat
npm install --legacy-peer-deps
```

### 2. Set up Clerk Authentication

1. Go to [Clerk Dashboard](https://dashboard.clerk.com/)
2. Create a new application
3. Choose "Next.js" as your framework
4. Copy your API keys from the dashboard

### 3. Configure Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# OpenRouter Configuration
OPEN_BASE_URL=https://openrouter.ai/api/v1
OPENAI_API_KEY=your_openrouter_api_key_here

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
CLERK_SECRET_KEY=your_clerk_secret_key_here

# Database (SQLite - already configured)
DATABASE_URL="file:./dev.db"

# Together AI (optional - for image generation)
NEXT_PUBLIC_TOGETHER_API_KEY=your_together_api_key_here
```

### 4. Set up the Database

The database is already configured with SQLite. Run the following command to create the database:

```bash
npx prisma migrate dev --name init
```

This will create the database with the following tables:
- `users` - User information from Clerk
- `conversations` - Chat conversations per user
- `messages` - Individual messages in conversations
- `summaries` - Auto-generated summaries for long conversations

## 🎯 Key Features Implemented

### ✅ User Authentication
- **Clerk Integration**: Secure user authentication with social login options
- **Protected Routes**: All chat functionality requires authentication
- **User Management**: Automatic user creation and sync

### ✅ Conversation History
- **Per-User Storage**: Each user has their own conversation history
- **Conversation Management**: Create, view, and delete conversations
- **Message Persistence**: All messages are saved to the database
- **Real-time Updates**: Conversations update in real-time

### ✅ Auto-Summarization
- **Smart Compression**: Automatically summarizes conversations with 20+ messages
- **Context Preservation**: Maintains important context for continuity
- **Efficient Storage**: Reduces database size by compressing old messages
- **Seamless Experience**: Users don't notice the summarization process

### ✅ Enhanced UI
- **Conversation Sidebar**: Browse and manage multiple conversations
- **User Profile**: Clerk user button with profile management
- **Responsive Design**: Works on all device sizes
- **Dark/Light Mode**: Theme switching with user preferences

## 🏗️ Architecture Overview

### Database Schema
```
User (1) ──→ (Many) Conversation (1) ──→ (Many) Message
                    │
                    └──→ (Many) Summary
```

### API Endpoints
- `POST /api/chat` - Send messages and get AI responses
- `GET /api/conversations` - Get user's conversations
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/[id]` - Get specific conversation
- `DELETE /api/conversations/[id]` - Delete conversation
- `POST /api/summarize` - Trigger auto-summarization
- `POST /api/user/sync` - Sync user data with Clerk

### State Management
- **Zustand Store**: Manages chat state, conversations, and user data
- **Real-time Updates**: Automatic state synchronization
- **Persistent Storage**: Conversations persist across sessions

## 🚀 Running the Application

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Open your browser:**
   Navigate to `http://localhost:3000`

3. **Sign in:**
   Use the "Sign In" button to authenticate with Clerk

4. **Start chatting:**
   Create conversations and chat with AI models

## 🔄 Auto-Summarization Details

### How it Works
1. **Trigger**: When a conversation reaches 20+ messages
2. **Process**: AI summarizes older messages (keeping recent 5)
3. **Storage**: Summary is saved, old messages are deleted
4. **Context**: Summaries are included in future conversations

### Configuration
You can adjust summarization settings in `lib/summarization.ts`:
- `maxMessages`: Threshold for triggering summarization (default: 20)
- `maxTokens`: Maximum context size (default: 2000)

## 🛠️ Development

### Database Operations
```bash
# View database in Prisma Studio
npx prisma studio

# Reset database
npx prisma migrate reset

# Generate Prisma client
npx prisma generate
```

### Code Quality
```bash
# Lint code
npm run lint

# Format code
npm run format

# Check formatting
npm run check-format
```

## 🔒 Security Features

- **Authentication Required**: All API endpoints require valid Clerk authentication
- **User Isolation**: Users can only access their own conversations
- **Input Validation**: All inputs are validated and sanitized
- **Error Handling**: Comprehensive error handling with user-friendly messages

## 📱 Mobile Support

The application is fully responsive and works on:
- Desktop browsers
- Tablet devices
- Mobile phones
- Progressive Web App (PWA) capabilities

## 🎨 Customization

### Themes
- Light and dark mode support
- Custom color scheme with green/natural tones
- Smooth theme transitions

### Models
- Support for multiple AI models via OpenRouter
- Easy model switching in the UI
- Provider icons for visual identification

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure `DATABASE_URL` is correctly set
   - Run `npx prisma migrate dev` to create the database

2. **Authentication Issues**
   - Verify Clerk API keys are correct
   - Check that the domain is added to Clerk dashboard

3. **API Errors**
   - Ensure OpenRouter API key is valid
   - Check network connectivity

### Getting Help

- Check the console for error messages
- Verify all environment variables are set
- Ensure all dependencies are installed with `--legacy-peer-deps`

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production
Make sure to set all environment variables in your deployment platform:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `OPENAI_API_KEY`
- `DATABASE_URL` (use a production database like PostgreSQL)

## 📈 Performance

- **Optimized Queries**: Efficient database queries with proper indexing
- **Lazy Loading**: Conversations load on demand
- **Auto-Summarization**: Reduces memory usage for long conversations
- **Caching**: Smart caching of frequently accessed data

## 🔮 Future Enhancements

Potential features to add:
- Conversation search and filtering
- Message reactions and favorites
- Export conversations in different formats
- Real-time collaboration
- Advanced summarization options
- Conversation analytics

---

**Happy Chatting! 🎉**

For more information, visit the [GitHub repository](https://github.com/imrofayel/Talaash-Chat).

