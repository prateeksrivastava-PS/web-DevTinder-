import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./userSlice";
import feedReducer from "./feedSlice";
import connectionReducer from "./connectionSlice"
import requestReducer from "./requestSlice"

// Root Redux store. Each key becomes a shared state branch consumed with
// useSelector and changed through the corresponding slice actions.
const appStore = configureStore({
  reducer: {
    user: userReducer, // Current authenticated user's profile.
    feed: feedReducer, // Discoverable profiles and feed actions.
    connections: connectionReducer, // Accepted connections.
    request: requestReducer, // Incoming connection requests.
  },
});
export default appStore;
