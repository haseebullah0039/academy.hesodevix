import http from "node:http";
import { createApp } from "./app";
import { config } from "./config";
import { initRealtime } from "./realtime";

const app = createApp();
const server = http.createServer(app);
initRealtime(server);
server.listen(config.PORT, () => console.log(`HesoDevix Academy API listening on :${config.PORT}`));
