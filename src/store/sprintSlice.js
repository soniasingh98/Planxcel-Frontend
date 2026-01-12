import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchSprints = createAsyncThunk(
  'sprints/fetchSprints',
  async (_, { rejectWithValue }) => {
    try {
      const data = await api.getSprints();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const sprintSlice = createSlice({
  name: 'sprints',
  initialState: {
    sprints: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSprints.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSprints.fulfilled, (state, action) => {
        state.loading = false;
        state.sprints = action.payload;
      })
      .addCase(fetchSprints.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default sprintSlice.reducer;