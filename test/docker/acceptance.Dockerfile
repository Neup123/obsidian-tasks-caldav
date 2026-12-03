FROM node:22-bookworm
WORKDIR /work
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
