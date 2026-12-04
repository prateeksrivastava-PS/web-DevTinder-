import { io } from "socket.io-client";
import { base_url } from "../Utils/constants";
// Create a reusable Socket.IO client instance
const socket = io(base_url, {
  autoConnect: false, // Connect only when we explicitly start it
  withCredentials: true, // Allow cookies to be sent during the connection
});

export default socket;