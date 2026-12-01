import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { BASE_URL } from "../../services/movieHelpers";

const pendingWatchlistIds = new Set();

export const fetchWatchlist = createAsyncThunk(
  "wishlist/fetchWatchlist",
  async () => {
    const result = await axios.get(`${BASE_URL}/watchlist`);
    return result.data;
  }
);

export const addToWatchlistAsync = createAsyncThunk(
  "wishlist/addToWatchlistAsync",
  async (movie) => {
    const payload = {
      movieId: String(movie.id),
      title: movie.title,
      poster: movie.poster,
      language: movie.language,
      releaseDate: movie.releaseDate,
      rating: movie.rating,
      duration: movie.duration,
      basePrice: movie.basePrice,
      status: movie.status,
      genres: movie.genres,
    };
    const result = await axios.post(`${BASE_URL}/watchlist`, payload);
    return result.data;
  },
  {
    condition: (movie, { getState }) => {
      const id = String(movie.id);
      const alreadyExists = getState().wishlistReducer.some(
        (item) => String(item.movieId || item.id) === id
      );
      if (alreadyExists || pendingWatchlistIds.has(id)) return false;
      pendingWatchlistIds.add(id);
      return true;
    },
  }
);

export const removeWatchlistItemAsync = createAsyncThunk(
  "wishlist/removeWatchlistItemAsync",
  async (id) => {
    await axios.delete(`${BASE_URL}/watchlist/${id}`);
    return String(id);
  }
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: [],
  reducers: {
    addToWishlist: (state, action) => {
      const movieId = String(action.payload.movieId || action.payload.id);
      const exists = state.some(
        (item) => String(item.movieId || item.id) === movieId
      );
      if (!exists) {
        state.push(action.payload);
      }
    },
    removeWishlistItem: (state, action) => {
      return state.filter((item) => String(item.id) !== String(action.payload));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWatchlist.fulfilled, (_state, action) => {
        return action.payload;
      })
      .addCase(addToWatchlistAsync.fulfilled, (state, action) => {
        pendingWatchlistIds.delete(String(action.meta.arg.id));
        const movieId = String(
          action.payload.movieId || action.payload.id
        );
        const exists = state.some(
          (item) => String(item.movieId || item.id) === movieId
        );
        if (!exists) {
          state.push(action.payload);
        }
      })
      .addCase(addToWatchlistAsync.rejected, (_state, action) => {
        pendingWatchlistIds.delete(String(action.meta.arg.id));
      })
      .addCase(removeWatchlistItemAsync.fulfilled, (state, action) => {
        return state.filter(
          (item) => String(item.id) !== String(action.payload)
        );
      });
  },
});

export const { addToWishlist, removeWishlistItem } = wishlistSlice.actions;
export default wishlistSlice.reducer;
