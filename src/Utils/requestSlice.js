import { createSlice } from "@reduxjs/toolkit";

// Caches connection requests received by the signed-in user.
const requestSlice = createSlice({
  name: "requests",
  initialState: null,
  reducers: {
    // Replace the cached request list with the latest API response.
    addRequest: (state, action) => {
      return action.payload;
    },
    // Remove a reviewed request by request document ID.
    removeRequest: (state, action) => {
      const newArray= state.filter((r)=>r._id !== action.payload)
      return newArray;
    },
  },
});

export const{addRequest,removeRequest}= requestSlice.actions;

export default requestSlice.reducer;
