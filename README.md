# E-shop Agent Search 🤖🛍️

An AI-powered web application that allows users to search for products across multiple e-commerce sites using intelligent agents. Built with Nuxt 3, TypeScript, and Puppeteer.

## Features

- 🔐 **Secure Authentication**: User registration and login with JWT tokens
- 🤖 **AI Agents**: Automated agents that log into e-shop accounts and perform searches
- 💬 **Chat Interface**: Modern chat UI for interacting with agents
- 📎 **File Support**: Upload images and documents to enhance search queries
- 🏪 **Multi-Store Search**: Search across 11+ supported e-commerce platforms
- 📊 **Real-time Status**: Monitor agent login status and activity
- 🔒 **Production Ready**: Docker support, security best practices, and deployment guides

## Supported E-shops

- macma.sk
- andapresents.com
- stickereurope.com / sticker-europe.com
- cottonclassics.com
- falk-ross.eu
- utteam.com
- helma365.eu
- anatex.sk
- presco.sk
- aaapapir.sk

## Tech Stack

- **Frontend**: Nuxt 3, Vue 3, TypeScript, Tailwind CSS, Nuxt UI
- **Backend**: Nitro, Prisma ORM, SQLite/PostgreSQL
- **Authentication**: JWT with bcrypt password hashing
- **Web Scraping**: Puppeteer for automated e-shop interactions
- **File Storage**: Local file system with image preview support
- **State Management**: Pinia stores for reactive state

## Quick Start

### Prerequisites

- Node.js 18+ or Bun
- Git

### Development Setup

1. **Clone the repository**:
```bash
git clone <repository-url>
cd eshop-agent-search
```

2. **Install dependencies**:
```bash
# With bun (recommended)
bun install

# Or with npm
npm install
```

3. **Set up environment variables**:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Initialize the database**:
```bash
bunx prisma generate
bunx prisma migrate dev --name init
```

5. **Start the development server**:
```bash
bun run dev
```

6. **Open your browser**:
Navigate to `http://localhost:3000`

## Project Structure

```
├── components/           # Vue components
│   ├── AgentManagerModal.vue
│   ├── AgentStatusIndicator.vue
│   ├── ChatInterface.vue
│   ├── FilePreview.vue
│   └── LoginButton.vue
├── layouts/             # Nuxt layouts
├── pages/               # Application pages
├── prisma/              # Database schema and migrations
├── server/              # Server-side API routes
│   ├── api/            # API endpoints
│   └── utils/          # Server utilities
├── stores/              # Pinia state stores
├── lib/                 # Shared libraries
└── uploads/             # File upload directory
```

## Usage

### 1. Create an Account
- Click the "Login" button in the header
- Switch to "Register" mode and create an account

### 2. Configure Agents
- Click on the "Agents" button to view agent status
- Click "Manage" to open the agent configuration modal
- Add your e-shop credentials for the stores you want to search

### 3. Start Searching
- Use the chat interface to ask about products
- Upload images to search by visual similarity
- Agents will automatically search across all configured e-shops

### 4. View Results
- Results are displayed in the chat with product details
- Click on product links to visit the e-shop directly
- Compare prices and details across multiple stores

## API Documentation

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Chat & Sessions
- `POST /api/chat/sessions` - Create a new chat session
- `POST /api/chat/messages` - Send a message

### Agent Management
- `GET /api/agents` - List user's agents
- `POST /api/agents/credentials` - Save agent credentials
- `POST /api/agents/search` - Perform multi-agent search

### File Management
- `POST /api/files/upload` - Upload files
- `GET /api/files/:id` - Get file metadata
- `GET /api/files/:id/download` - Download file
- `GET /api/files/:id/preview` - Preview image files

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed production deployment instructions.

### Quick Docker Deployment

```bash
# Build and run
docker-compose up -d

# Initialize database
docker-compose exec app bunx prisma migrate deploy
```

## Security

- JWT tokens for authentication
- Bcrypt password hashing
- Encrypted storage of e-shop credentials
- Input validation and sanitization
- File upload restrictions and validation
- CORS protection
- Rate limiting ready

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- Check the [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment issues
- Review application logs for debugging
- Ensure all environment variables are properly configured
- Verify database connections and migrations

## Roadmap

- [ ] Add more e-commerce platforms
- [ ] Implement product price tracking
- [ ] Add product comparison features
- [ ] Integration with external APIs
- [ ] Mobile app version
- [ ] Advanced search filters
- [ ] Product recommendation engine

---

Built with ❤️ using Nuxt 3 and modern web technologies.
