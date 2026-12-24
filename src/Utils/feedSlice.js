import { createSlice } from "@reduxjs/toolkit";

// Stores discoverable profiles and removes a profile after an interest/ignore action.
const feedSlice= createSlice({
    name:"feed",
    initialState:null,
    reducers:{
        addFeed:(state,action)=>{
            return action.payload;
        },
        removeUserFromFeed:(state,action)=>{
             const newFeed= state.filter((user)=> user._id !== action.payload)
             return newFeed;
        }

    }
})
export const {addFeed,removeUserFromFeed}= feedSlice.actions;

export  default feedSlice.reducer;