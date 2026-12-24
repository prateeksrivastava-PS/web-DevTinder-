import { createSlice } from "@reduxjs/toolkit";

// Stores the authenticated user's profile for navigation and profile pages.
const userSlice = createSlice({
  name: "user",
  initialState: null,
  reducers: {
    // Replace the current profile after session restore, login, signup, or edit.
    addUser: (state, action) => {
      return action.payload;
    },
    // Return to the unauthenticated state after logout.
    removeUser: () => {
      return null;
    },
  },
});
export  const {addUser,removeUser}= userSlice.actions;
export default userSlice.reducer;
