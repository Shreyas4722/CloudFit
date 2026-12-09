FROM node:20-alpine

WORKDIR /app

# Copy root and backend packages
COPY package.json ./
COPY backend/package.json ./backend/
COPY ai ./ai
COPY database ./database

WORKDIR /app/backend
RUN npm install --omit=dev

WORKDIR /app
RUN npm install dotenv better-sqlite3 @google/generative-ai --omit=dev

COPY backend ./backend

EXPOSE 5001

CMD ["node", "backend/src/server.js"]
