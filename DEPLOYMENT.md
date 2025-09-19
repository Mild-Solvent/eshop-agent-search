# Deployment Guide

This guide covers how to deploy the E-shop Agent Search application to production.

## Prerequisites

- Node.js 18+ or Docker
- A server with at least 2GB RAM (recommended)
- Domain name (for HTTPS setup)

## Environment Setup

1. Copy the production environment template:
```bash
cp .env.production .env
```

2. Update the `.env` file with your production values:
```env
# CRITICAL: Change these in production!
JWT_SECRET="your-super-secure-jwt-secret-here"
DATABASE_URL="file:./production.db"

# Optional: Use PostgreSQL instead of SQLite
# DATABASE_URL="postgresql://username:password@localhost:5432/eshop_agents"
```

## Deployment Options

### Option 1: Docker Deployment (Recommended)

1. Build and run with Docker Compose:
```bash
# Basic deployment
docker-compose up -d

# With Nginx reverse proxy
docker-compose --profile production up -d

# With PostgreSQL
docker-compose --profile postgres up -d
```

2. Initialize the database:
```bash
docker-compose exec app bunx prisma migrate deploy
```

### Option 2: Manual Deployment

1. Install dependencies:
```bash
bun install
```

2. Generate Prisma client:
```bash
bunx prisma generate
```

3. Run database migrations:
```bash
bunx prisma migrate deploy
```

4. Build the application:
```bash
bun run build
```

5. Start the production server:
```bash
node .output/server/index.mjs
```

### Option 3: PM2 Deployment

1. Install PM2:
```bash
npm install -g pm2
```

2. Create PM2 ecosystem file (`ecosystem.config.js`):
```javascript
module.exports = {
  apps: [{
    name: 'eshop-agent-search',
    script: '.output/server/index.mjs',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}
```

3. Deploy with PM2:
```bash
bun run build
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## SSL/HTTPS Setup

### With Nginx

1. Install Nginx and Certbot:
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx

# CentOS/RHEL
sudo yum install nginx certbot python3-certbot-nginx
```

2. Create Nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

3. Get SSL certificate:
```bash
sudo certbot --nginx -d your-domain.com
```

## Database Management

### SQLite (Default)
- Database file location: `./production.db`
- Backup: `cp production.db backup-$(date +%Y%m%d).db`

### PostgreSQL (Optional)
- Update `DATABASE_URL` in `.env`
- Run migrations: `bunx prisma migrate deploy`

## Monitoring & Maintenance

### Health Check Endpoint
The application provides a health check at `/api/health`

### Log Management
- Application logs are written to stdout
- Use PM2, Docker logs, or your system's log management

### Updates
```bash
# Pull latest code
git pull origin main

# Reinstall dependencies
bun install

# Run migrations
bunx prisma migrate deploy

# Rebuild
bun run build

# Restart service
# Docker: docker-compose restart app
# PM2: pm2 restart eshop-agent-search
# systemd: sudo systemctl restart your-service
```

## Security Considerations

1. **Environment Variables**: Never commit `.env` files with production secrets
2. **JWT Secret**: Use a strong, unique secret key
3. **File Uploads**: Monitor upload directory size and implement cleanup
4. **Rate Limiting**: Consider implementing rate limiting for API endpoints
5. **Firewall**: Only expose necessary ports (80, 443, SSH)
6. **Regular Updates**: Keep dependencies and system packages updated

## Performance Optimization

1. **Caching**: Enable Nginx caching for static assets
2. **CDN**: Use a CDN for better global performance
3. **Database**: Monitor query performance and add indexes as needed
4. **Memory**: Monitor memory usage, especially with multiple Puppeteer instances

## Troubleshooting

### Common Issues

1. **Puppeteer fails to launch**:
   - Install Chrome/Chromium dependencies
   - Set `PUPPETEER_EXECUTABLE_PATH` environment variable

2. **Database connection errors**:
   - Check `DATABASE_URL` format
   - Ensure database server is running
   - Verify connection permissions

3. **File upload issues**:
   - Check `UPLOAD_DIR` permissions
   - Verify disk space
   - Check `MAX_FILE_SIZE` setting

4. **Memory issues**:
   - Increase server memory
   - Limit concurrent agents
   - Implement agent cleanup

### Logs

```bash
# Docker logs
docker-compose logs app

# PM2 logs
pm2 logs eshop-agent-search

# System logs
journalctl -u your-service
```

## Backup Strategy

1. **Database backups**: Schedule regular database backups
2. **File backups**: Backup upload directory
3. **Configuration backups**: Backup environment files and configs
4. **Code backups**: Use Git and consider automated deployments

## Support

For deployment issues or questions, please check:
1. Application logs
2. Database connectivity
3. Environment variable configuration
4. System resources (memory, disk space)
