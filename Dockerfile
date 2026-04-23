# Stage 1 - install all dependecies

FROM node:20-alpine AS deps

WORKDIR /app

# Copy ONLY package files first
# Why: If your code changes but package.json doesn't,
# Docker reuses the cached npm ci layer. Huge time saver.

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./ 

# Install dependencies

RUN npm install -g pnpm && pnpm install --frozen-lockfile

#============================================================

# Stage 2 - build the app

FROM node:20-alpine AS builder

WORKDIR /app

# Bring in node modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy the rest of the app's source code
COPY . .

# Pass DATABASE_URL as build argument for Prisma initialization
# This allows Prisma to be imported during the build phase
ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL

RUN npm run build

#============================================================

# Stage 3 - actual production image

FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Security best practices
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy ONLY what Next.js needs to run
# standalone output bundles the server + minimal deps

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public


USER nextjs

EXPOSE 3000

ENV PORT=3000

CMD ["node", "server.js"]





