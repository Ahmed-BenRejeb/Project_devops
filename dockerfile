### STAGE 1: Build project ###
FROM node:18-alpine AS build


# Install security updates
RUN apk upgrade --no-cache

# Create non-root user and group
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodeuser -u 1001 -G nodejs


WORKDIR /app

# Copy dependency files
COPY --chown=nodeuser:nodejs package*.json ./

# Install ALL dependencies (including devDependencies)
RUN npm ci --only=production --no-audit --no-fund && \
    npm cache clean --force
COPY --chown=nodeuser:nodejs . .

RUN rm -f .env .env.* && \
    rm -rf .git
USER nodeuser



EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/', (res) => process.exit(res.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "index.js"]


