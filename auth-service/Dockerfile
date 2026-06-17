FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

RUN addgroup -g 1001 app2
RUN adduser -u 1001 -S user2 -G app2
COPY . .
RUN chown -R user2:app2 /app
USER user2

EXPOSE 5000

CMD ["node", "index.js"]