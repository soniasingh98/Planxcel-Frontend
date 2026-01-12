import { configureStore } from "@reduxjs/toolkit";
import sprintReducer from "./sprintSlice";
import authReducer from "./authSlice";
import taskReducer from "./taskSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    sprints: sprintReducer,
    tasks: taskReducer,
  },
});
