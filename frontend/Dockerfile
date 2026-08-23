FROM node:18-alpine AS base

# This Dockerfile can build any of the 4 Next.js apps by passing the APP_NAME arg.
# e.g., docker build --build-arg APP_NAME=admin-web -t mfish-admin-web .

FROM base AS builder
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# Copy workspace packages
COPY frontend/ ./frontend/
# Install dependencies using pnpm
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Build the specific app
ARG APP_NAME
RUN cd frontend/apps/${APP_NAME} && pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
ARG APP_NAME

# Next.js standalone output must be enabled in next.config.js for this to work perfectly,
# but we'll copy standard build output for now.
COPY --from=builder /app/frontend/apps/${APP_NAME}/public ./public
COPY --from=builder /app/frontend/apps/${APP_NAME}/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/frontend/apps/${APP_NAME}/package.json ./package.json

EXPOSE 3000
CMD ["npm", "start"]
