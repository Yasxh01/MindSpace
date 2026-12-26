FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY build.mjs ./
COPY frontend ./frontend
RUN node build.mjs --campus && npm prune --omit=dev
FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/campus ./campus
COPY --from=build /app/node_modules ./node_modules
COPY backend/postgres.mjs backend/platform.mjs backend/school.mjs ./backend/
COPY supabase ./supabase
RUN mkdir /data && chown node:node /data
USER node
ENV MT_DATABASE=/data/mindtrace.sqlite MT_BACKUP_DIR=/data/backups
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "require('node:http').get({host:'127.0.0.1',port:4173,path:'/health',headers:{host:new URL(process.env.MT_ORIGIN).host}},r=>process.exit(r.statusCode===200?0:1))"
CMD ["node","backend/school.mjs"]
