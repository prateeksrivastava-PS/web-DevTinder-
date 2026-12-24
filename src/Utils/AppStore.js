import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./userSlice";
import feedReducer from "./feedSlice";
import connectionReducer from "./connectionSlice"
import requestReducer from "./requestSlice"

// Central Redux store used by all application components.
const appStore = configureStore({
  reducer: { user: userReducer ,feed: feedReducer,   connections:connectionReducer,
    request:requestReducer
  },
});
export default appStore;
