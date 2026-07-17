# Stage 1: Build the React application
FROM node:22-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package.json package-lock.json ./

# Install npm dependencies
RUN npm install

# Copy full frontend codebase
COPY . .

# Set default Vite API URL pointing to the Nginx relative reverse proxy path
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

# Build assets
RUN npm run build

# Stage 2: Serve the build folder using Nginx
FROM nginx:stable-alpine

# Copy custom Nginx routing and reverse proxy configs
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build assets
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
