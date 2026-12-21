# One container = one match. Node runs Bali's src/rules.ts directly by stripping its types.
FROM node:22-slim
WORKDIR /app/server
ENV NODE_ENV=production PORT=7777
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
WORKDIR /app
COPY server ./server
COPY src/rules.ts ./src/rules.ts
EXPOSE 7777/tcp
USER node
CMD ["node", "--experimental-strip-types", "--disable-warning=ExperimentalWarning", "server/main.js"]
