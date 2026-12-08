import http from "node:http";
import crypto from "node:crypto";
import { AccessToken } from "livekit-server-sdk";

const port = Number(process.env.PORT || 3000);
const livekitUrl = process.env.LIVEKIT_URL;
const apiKey = process.env.LIVEKIT_API_KEY;
const apiSecret = process.env.LIVEKIT_API_SECRET;

if (!livekitUrl || !apiKey || !apiSecret) {
  throw new Error("LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET are required");
}

function json(response, status, value) {
  response.writeHead(status, {
    "content-type": "application/json",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type"
  });
  response.end(JSON.stringify(value));
}

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    return json(response, 204, {});
  }

  if (request.method === "GET" && request.url === "/health") {
    return json(response, 200, { status: "ok" });
  }

  if (request.method === "POST" && request.url === "/api/sessions") {
    const roomName = `cloudphone-${crypto.randomUUID()}`;
    const participantName = `android-${crypto.randomUUID().slice(0, 8)}`;

    const token = new AccessToken(apiKey, apiSecret, {
      identity: participantName,
      ttl: "15m"
    });

    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true
    });

    return json(response, 200, {
      url: livekitUrl,
      token: await token.toJwt(),
      roomName,
      participantName
    });
  }

  return json(response, 404, { error: "Not found" });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`CloudPhone backend listening on port ${port}`);
});
