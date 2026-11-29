import { io } from "socket.io-client";
import fs from "fs";
const s = io("http://127.0.0.1:3001");
await new Promise(r => s.once("connect", r));
const res = await new Promise(r => s.emit("room:create", {}, r));
fs.writeFileSync("/tmp/room.json", JSON.stringify(res));
setTimeout(() => s.emit("room:start", { roomCode: res.roomCode, hostToken: res.hostToken }, r => 0), 500);
setInterval(()=>{}, 1000);
