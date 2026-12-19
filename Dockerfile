FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY lib ./lib
ENTRYPOINT ["node", "bin/mvp-spec-estimator-mcp.js"]
