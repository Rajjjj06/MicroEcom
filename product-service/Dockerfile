FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
RUN addgroup -g 1001 app5
RUN adduser -u 1001 -S user5 -G app5
COPY . .
RUN chown -R user5:app5 /app
USER user5
EXPOSE 5001
CMD ["node", "index.js"]