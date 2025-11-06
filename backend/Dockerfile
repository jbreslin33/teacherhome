FROM node:20-alpine
WORKDIR /app
COPY package*.json ./

# Install dependencies
RUN apk add --no-cache curl python3 make g++ build-base && \
    npm ci --only=production && \
    # Rebuild native bcrypt from source so binaries match musl/glibc in the image
    npm rebuild bcrypt --build-from-source || true

COPY . .
EXPOSE 4000

CMD ["node", "src/bcrypt-test.js"]
