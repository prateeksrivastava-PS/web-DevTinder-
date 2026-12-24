import { createSlice } from "@reduxjs/toolkit";

// Holds the current page of profiles available for discovery.
const feedSlice= createSlice({
    name:"feed",
    initialState:null,
    reducers:{
        // Store the profile array returned by the paginated feed endpoint.
        addFeed:(state,action)=>{
            return action.payload;
        },
        // Remove a profile after the user responds to its connection card.
        removeUserFromFeed:(state,action)=>{
             const newFeed= state.filter((user)=> user._id !== action.payload)
             return newFeed;
        }

    }
})
export const {addFeed,removeUserFromFeed}= feedSlice.actions;

export  default feedSlice.reducer;