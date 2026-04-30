import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/tasks`;

export const fetchTasks = createAsyncThunk("tasks/fetchTasks", async (_, thunkAPI) => {
  const token = thunkAPI.getState().auth.token;
  const res = await axios.get(API_URL, { headers: { Authorization: `Bearer ${token}` } });
  return res.data;
});

export const addTask = createAsyncThunk("tasks/addTask", async (taskData, thunkAPI) => {
  const token = thunkAPI.getState().auth.token;
  const res = await axios.post(API_URL, taskData, { headers: { Authorization: `Bearer ${token}` } });
  return res.data;
});

export const updateTask = createAsyncThunk("tasks/updateTask", async ({ id, taskData }, thunkAPI) => {
  const token = thunkAPI.getState().auth.token;
  const res = await axios.put(`${API_URL}/${id}`, taskData, { headers: { Authorization: `Bearer ${token}` } });
  return res.data;
});

export const deleteTask = createAsyncThunk("tasks/deleteTask", async (id, thunkAPI) => {
  const token = thunkAPI.getState().auth.token;
  await axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  return id;
});

export const fetchInsights = createAsyncThunk("tasks/fetchInsights", async (_, thunkAPI) => {
  const token = thunkAPI.getState().auth.token;
  const res = await axios.get(`${API_URL}/insights`, { headers: { Authorization: `Bearer ${token}` } });
  return res.data;
});

const tasksSlice = createSlice({
  name: "tasks",
  initialState: {
    tasks: [],
    insights: null,
    status: "idle",
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.tasks = action.payload;
      })
      .addCase(fetchInsights.fulfilled, (state, action) => {
        state.insights = action.payload;
      });
  },
});

export default tasksSlice.reducer;
