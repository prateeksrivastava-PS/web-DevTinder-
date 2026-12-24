import { createSlice } from "@reduxjs/toolkit";

// Caches accepted connections so the list and chat navigation share one source.
const connectionSlice= createSlice({
    name:"connections",
    initialState:null,
    reducers:{
        // Replace the cache with the connection list returned by the API.
        addConnections: (state,action)=>{
            return action.payload
        },
        // Remove one connection by its user ID when a caller needs to update the cache.
        removeConnections:(state,action)=>{
            const newArray= state.filter((r)=>r._id!==action.payload)
            return newArray;

        }
    }
});

export const {addConnections,removeConnections}=connectionSlice.actions;
export default connectionSlice.reducer;