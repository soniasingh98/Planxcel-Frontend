import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";
import toast from "react-hot-toast";

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.login(credentials);
      localStorage.setItem("token", response.token);
      const user = {
        userId: response.userId,
        username: response.username,
        email: response.email,
        role: response.role,
      };
      localStorage.setItem("user", JSON.stringify(user));
      return { user, token: response.token };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const register = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.register(userData);

      // Store token and user data
      localStorage.setItem("token", response.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: response.userId,
          username: response.username,
          email: response.email,
          role: response.role,
        })
      );

      return {
        user: {
          userId: response.userId,
          username: response.username,
          email: response.email,
          role: response.role,
        },
        token: response.token,
      };
    } catch (error) {
      return rejectWithValue(error.message || "Registration failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    },
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        // Show success toast for login
        toast.success(`Welcome back, ${action.payload.user.username}!`, {
          duration: 3000,
        });
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        // Show error toast for login
        toast.error(action.payload || "Login failed. Please try again.", {
          duration: 4000,
        });
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
        // Show success toast for registration
        toast.success(`Welcome to PlanXcel, ${action.payload.user.username}!`, {
          duration: 4000,
        });
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        // Show error toast for registration
        toast.error(
          action.payload || "Registration failed. Please try again.",
          {
            duration: 4000,
          }
        );
      });
  },
});

export const { logout, setCredentials } = authSlice.actions;
export default authSlice.reducer;
