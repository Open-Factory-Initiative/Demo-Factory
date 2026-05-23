FROM node:22-slim

WORKDIR /app
COPY services/web_ui/package.json /app/package.json
COPY services/web_ui/package-lock.json /app/package-lock.json
RUN npm ci
COPY services/web_ui /app
EXPOSE 3000
CMD ["npm", "run", "dev"]
