FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install
RUN addgroup -g 1001 app1 
RUN adduser -u 1001 -S user1 -G app1
COPY . .
RUN chown -R user1:app1 /app
USER user1

EXPOSE 4999

CMD ["node", "index.js"]