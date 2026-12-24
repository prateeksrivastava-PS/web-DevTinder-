import { BrowserRouter, Route, Routes } from "react-router-dom";
import Body from "./components/Body";
import Login from "./components/Login";
import Profile from "./components/Profile";
import Connections from "./components/Connections";
import Requests from "./components/Requests";
import { Provider } from "react-redux";
import appStore from "./Utils/AppStore";
import Feed from "./components/Feed";
import Chat from "./components/Chat";

// Application entry component. The Redux provider makes shared state available,
// while the browser router maps URLs to pages inside the common Body layout.
function App() {
  return (
    <Provider store={appStore}>
      <BrowserRouter>
        <Routes>
          {/* Body keeps the navigation and footer in place as child routes change. */}
          <Route path="/" element={<Body />}>
            {/* The feed is the default landing page. */}
            <Route index element={<Feed />} />
            {/* Account access and profile management. */}
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
            {/* Social graph: received requests, accepted connections, and chat. */}
            <Route path="/connections" element={<Connections />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/chat/:userId" element={<Chat />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
