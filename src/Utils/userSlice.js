import { createSlice } from "@reduxjs/toolkit";

// Stores the currently authenticated user and provides login/logout actions.
const userSlice = createSlice({
  name: "user",
  initialState: null,
  reducers: {
    addUser: (state, action) => {
      return action.payload;
    },
    removeUser: () => {
      return null;
    },
  },
});
export  const {addUser,removeUser}= userSlice.actions;
export default userSlice.reducer;
