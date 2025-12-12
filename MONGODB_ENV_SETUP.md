# MongoDB Environment Variables Setup

## Required Environment Variables

Create a `.env` file in the root of your project with the following variables:

```env
# MongoDB Configuration
# For local development, use: mongodb://localhost:27017/your-database-name
# For MongoDB Atlas (cloud), use: mongodb+srv://username:password@cluster.mongodb.net/database-name?retryWrites=true&w=majority
MONGODB_URI=mongodb://localhost:27017/xpensio

# JWT Secret Key (CHANGE THIS IN PRODUCTION!)
# Generate a strong random string: openssl rand -base64 32
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Email Service (Brevo/Sendinblue)
BREVO_API_KEY=your-brevo-api-key-here
BREVO_SENDER_EMAIL=your-verified-sender-email@example.com

# Node Environment
NODE_ENV=development
```

## MongoDB Connection Examples

### Local MongoDB
```env
MONGODB_URI=mongodb://localhost:27017/xpensio
```

### MongoDB Atlas (Cloud)
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/xpensio?retryWrites=true&w=majority
```

### MongoDB with Authentication
```env
MONGODB_URI=mongodb://username:password@localhost:27017/xpensio?authSource=admin
```

## Generating JWT Secret

For production, generate a strong random secret:

```bash
# Using OpenSSL
openssl rand -base64 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Setting Up MongoDB Atlas (Free Tier)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (free tier available)
4. Create a database user
5. Whitelist your IP address (or use 0.0.0.0/0 for development)
6. Get your connection string
7. Replace `<password>` and `<dbname>` in the connection string
8. Add to your `.env` file

## Security Notes

- **Never commit `.env` file to version control**
- Use strong, unique JWT secrets in production
- Restrict MongoDB access by IP in production
- Use environment-specific values for different environments (dev, staging, prod)








