import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import axios from "axios";

// Include the session cookie on Axios API calls so the server can identify
// the signed-in user without storing an auth token in browser storage.
axios.defaults.withCredentials = true;

// Start React in development checks mode and mount the routed app into
// the root element declared by index.html.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
