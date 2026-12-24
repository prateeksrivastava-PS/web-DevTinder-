import { io } from "socket.io-client";
import { socket_url } from "../Utils/constants";

// Shared Socket.IO client. Chat connects it only after loading a connection,
// avoiding a persistent socket connection while the user is on other pages.
const socket = io(socket_url, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
});

export default socket;