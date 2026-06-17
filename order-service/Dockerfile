FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
RUN addgroup -g 1001 -S app4
RUN adduser -u 1001 -S user4 -G app4
COPY . . 
RUN chown -R user4:app4 /app
USER user4
EXPOSE 5003
CMD ["node", "index.js"]