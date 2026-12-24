# DevTinder

DevTinder is a React and Vite client for discovering developer profiles,
managing connection requests, and chatting with accepted connections.

## Technology

- React 19 for the component-based user interface
- Vite for development and production builds
- React Router for client-side navigation
- Redux Toolkit for authenticated user, feed, request, and connection state
- Axios for REST API requests
- Socket.IO Client for real-time chat
- Tailwind CSS and DaisyUI for responsive components and styling

## Application Flow

1. `App.jsx` creates the Redux store and defines all browser routes.
2. `Body.jsx` restores the logged-in user and renders the shared navbar,
   routed page, and footer.
3. `Login.jsx` authenticates or registers a user.
4. `Feed.jsx` shows discoverable profiles and pagination.
5. `Requests.jsx` and `Connections.jsx` manage incoming requests and
   accepted connections.
6. `Chat.jsx` loads chat history and sends text, image, or file messages.
7. `EditProfile.jsx` updates user details and provides a live profile preview.

## Development

```bash
npm install
npm run dev
```

## Validation

```bash
npm run lint
npm run build
```

The API and Socket.IO server addresses are centralized in
`src/Utils/constants.js`.