import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchTasksBySprint = createAsyncThunk(
  'tasks/fetchTasksBySprint',
  async (sprintId, { rejectWithValue }) => {
    try {
      const data = await api.getTasksBySprint(sprintId);
      return { sprintId, tasks: data };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    tasksBySprint: {},
    loading: {},
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasksBySprint.pending, (state, action) => {
        const sprintId = action.meta.arg;
        state.loading[sprintId] = true;
        state.error = null;
      })
      .addCase(fetchTasksBySprint.fulfilled, (state, action) => {
        const { sprintId, tasks } = action.payload;
        state.loading[sprintId] = false;
        state.tasksBySprint[sprintId] = tasks;
      })
      .addCase(fetchTasksBySprint.rejected, (state, action) => {
        const sprintId = action.meta.arg;
        state.loading[sprintId] = false;
        state.error = action.payload;
      });
  },
});

export default taskSlice.reducer;