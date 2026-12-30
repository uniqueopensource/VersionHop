FROM node:22-alpine
WORKDIR /opt/versionhop
COPY package.json LICENSE ./
COPY bin bin
COPY src src
WORKDIR /work
USER node
ENTRYPOINT ["node", "/opt/versionhop/bin/versionhop.cjs"]
CMD ["--example", "immich"]
