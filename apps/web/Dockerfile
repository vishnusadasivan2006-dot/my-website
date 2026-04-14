FROM node:22-alpine
WORKDIR /app
COPY package.json tsconfig.json next.config.ts tailwind.config.ts postcss.config.js ./
COPY app ./app
RUN npm install && npm run build
CMD ["npm", "run", "start"]
