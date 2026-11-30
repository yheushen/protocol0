# The protocol0 relay, for the internet. Build it from inside the relay folder:
#   cd relay && docker build -t protocol0-relay .      (fly deploy does this for you)
# This file was written without running Docker. See docs/relay/DEPLOY.md.
FROM node:22-slim

WORKDIR /app

# The relay is written in TypeScript and runs through tsx (the same way as on a developer computer).
# tsx is the only package installed. The relay itself uses only what Node has built in.
# The package.json here only says "use modern import syntax".
RUN echo '{"name":"relay-image","private":true,"type":"module"}' > package.json \
 && npm install --omit=dev --no-audit --no-fund tsx@4.23.15

COPY src ./src

# Production mode, with the limits of config.ts. Every value can be set from outside.
# The port comes from PORT. Fly sets the value from fly.toml.
ENV RELAY_MODE=production \
    PORT=8080 \
    HOST=0.0.0.0 \
    RELAY_DIR=/data

# This image runs as root on purpose: a Fly volume is owned by root, and a normal user
# could not write to it. The relay opens 1 port and writes only inside RELAY_DIR.
EXPOSE 8080
CMD ["node", "--import", "tsx", "src/main.ts", "--production"]
