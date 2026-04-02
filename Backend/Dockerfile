# Backend Dockerfile
FROM node:20-alpine

WORKDIR /app

# Install production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY . .

EXPOSE 5000

ENV NODE_ENV production

# Render note: set DATABASE_URL, JWT_SECRET, etc. in Render environment
CMD ["npm", "start"]
