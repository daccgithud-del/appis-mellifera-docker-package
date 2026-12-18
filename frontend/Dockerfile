FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=http://localhost:8080/app/v1/appismellifera
# Tamaño máximo de archivo en MB
ARG VITE_MAX_FILE_SIZE=10
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_MAX_FILE_SIZE=$VITE_MAX_FILE_SIZE

RUN npm run build

FROM nginx:1.27-alpine AS runtime

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

RUN addgroup -S nginx && adduser -S -G nginx nginx || true \
    && mkdir -p /tmp/nginx /var/cache/nginx /var/run \
    && chown -R nginx:nginx /usr/share/nginx/html /tmp/nginx /var/cache/nginx /var/run \
    && chmod -R 755 /usr/share/nginx/html

USER nginx

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
