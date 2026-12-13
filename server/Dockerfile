FROM node:22-slim

# Prisma's engine needs OpenSSL, which the slim image doesn't include
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1. Copy only the package files, then install (cached until they change)
COPY package*.json ./
RUN npm ci --omit=dev

# 2. Copy the rest of the code, then generate the Prisma client
COPY . .
RUN npx prisma generate

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]