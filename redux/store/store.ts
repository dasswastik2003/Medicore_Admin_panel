import { configureStore } from "@reduxjs/toolkit";
import authSlice from "../slice/authSlice";
import doctorSlice from "../slice/doctorSlice";
import appointmentSlice from "../slice/appoinmentSlice";

export const store=configureStore({
    reducer:{
        auth:authSlice.reducer,
        doctor: doctorSlice.reducer,
        appointment: appointmentSlice.reducer,
        
    }
})

export default store;