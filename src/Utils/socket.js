import { io } from "socket.io-client";
import { socket_url } from "../Utils/constants";

// Single reusable Socket.IO client used by the chat page.
const socket = io(socket_url, {
  autoConnect: false, // Connect only when we explicitly start it
  withCredentials: true, // Allow cookies to be sent during the connection
   transports: ["websocket", "polling"],
});

export default socket;