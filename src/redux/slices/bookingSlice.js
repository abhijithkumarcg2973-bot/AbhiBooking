import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { BASE_URL } from "../../services/movieHelpers";

export const fetchBookings = createAsyncThunk(
  "bookings/fetchBookings",
  async () => {
    const result = await axios.get(`${BASE_URL}/bookings`);
    return result.data;
  }
);

export const createBookingAsync = createAsyncThunk(
  "bookings/createBookingAsync",
  async (bookingPayload) => {
    const result = await axios.post(`${BASE_URL}/bookings`, bookingPayload);
    return result.data;
  }
);

export const cancelBookingAsync = createAsyncThunk(
  "bookings/cancelBookingAsync",
  async (bookingId) => {
    await axios.delete(`${BASE_URL}/bookings/${bookingId}`);
    return String(bookingId);
  }
);

const bookingSlice = createSlice({
  name: "bookings",
  initialState: {
    loading: false,
    items: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBookings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.items = [...action.payload].reverse();
      })
      .addCase(fetchBookings.rejected, (state) => {
        state.loading = false;
      })
      .addCase(createBookingAsync.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(cancelBookingAsync.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (b) => String(b.id) !== String(action.payload)
        );
      });
  },
});

export default bookingSlice.reducer;
