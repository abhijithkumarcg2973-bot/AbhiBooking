import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { BASE_URL } from "../../services/movieHelpers";

export const getAllMovies = createAsyncThunk(
  "movies/getAllMovies",
  async () => {
    const result = await axios.get(`${BASE_URL}/movies`);
    return result.data;
  }
);

export const addMovieReview = createAsyncThunk(
  "movies/addMovieReview",
  async ({ movieId, updatedReviews }) => {
    const result = await axios.patch(`${BASE_URL}/movies/${movieId}`, {
      reviews: updatedReviews,
    });
    return result.data;
  }
);

export const updateMovieBookedSeats = createAsyncThunk(
  "movies/updateMovieBookedSeats",
  async ({ movieId, bookedSeats }) => {
    const result = await axios.patch(`${BASE_URL}/movies/${movieId}`, {
      bookedSeats,
    });
    return result.data;
  }
);

function applyFilters(state) {
  const search = state.searchTerm.trim().toLowerCase();
  let filtered = state.dummyAllMovies.filter((movie) => {
    const matchesSearch =
      !search ||
      movie.title.toLowerCase().includes(search) ||
      movie.language.toLowerCase().includes(search) ||
      movie.genres?.some((g) => g.toLowerCase().includes(search));

    const matchesLocation =
      state.selectedLocation === "All Cities" ||
      movie.locations?.includes(state.selectedLocation);

    const matchesLanguage =
      state.selectedLanguage === "All" ||
      movie.language === state.selectedLanguage ||
      movie.languages?.includes(state.selectedLanguage);

    const matchesGenre =
      state.selectedGenre === "All" ||
      movie.genres?.includes(state.selectedGenre);

    const matchesStatus =
      state.selectedStatus === "All" || movie.status === state.selectedStatus;

    return (
      matchesSearch &&
      matchesLocation &&
      matchesLanguage &&
      matchesGenre &&
      matchesStatus
    );
  });

  if (state.sortBy === "releaseDesc") {
    filtered = [...filtered].sort(
      (a, b) => new Date(b.releaseDate) - new Date(a.releaseDate)
    );
  } else if (state.sortBy === "releaseAsc") {
    filtered = [...filtered].sort(
      (a, b) => new Date(a.releaseDate) - new Date(b.releaseDate)
    );
  } else if (state.sortBy === "ratingDesc") {
    filtered = [...filtered].sort((a, b) => b.rating - a.rating);
  } else if (state.sortBy === "priceAsc") {
    filtered = [...filtered].sort((a, b) => a.basePrice - b.basePrice);
  }

  state.allMovies = filtered;
}

function syncUpdatedMovie(state, updatedMovie) {
  state.dummyAllMovies = state.dummyAllMovies.map((m) =>
    String(m.id) === String(updatedMovie.id) ? updatedMovie : m
  );
  applyFilters(state);
}

const movieSlice = createSlice({
  name: "movies",
  initialState: {
    loading: true,
    allMovies: [],
    dummyAllMovies: [],
    error: "",
    searchTerm: "",
    selectedLocation: "All Cities",
    selectedLanguage: "All",
    selectedGenre: "All",
    selectedStatus: "All",
    sortBy: "releaseDesc",
  },
  reducers: {
    searchMovie: (state, action) => {
      state.searchTerm = action.payload;
      applyFilters(state);
    },
    setLocationFilter: (state, action) => {
      state.selectedLocation = action.payload;
      applyFilters(state);
    },
    setLanguageFilter: (state, action) => {
      state.selectedLanguage = action.payload;
      applyFilters(state);
    },
    setGenreFilter: (state, action) => {
      state.selectedGenre = action.payload;
      applyFilters(state);
    },
    setStatusFilter: (state, action) => {
      state.selectedStatus = action.payload;
      applyFilters(state);
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
      applyFilters(state);
    },
    resetMovieFilters: (state) => {
      state.searchTerm = "";
      state.selectedLocation = "All Cities";
      state.selectedLanguage = "All";
      state.selectedGenre = "All";
      state.selectedStatus = "All";
      state.sortBy = "releaseDesc";
      applyFilters(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllMovies.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(getAllMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.dummyAllMovies = action.payload;
        state.error = "";
        applyFilters(state);
      })
      .addCase(getAllMovies.rejected, (state) => {
        state.loading = false;
        state.allMovies = [];
        state.dummyAllMovies = [];
        state.error =
          "Unable to connect to AbhiBook server. Please start JSON Server on port 3001.";
      })
      .addCase(addMovieReview.fulfilled, (state, action) => {
        syncUpdatedMovie(state, action.payload);
      })
      .addCase(updateMovieBookedSeats.fulfilled, (state, action) => {
        syncUpdatedMovie(state, action.payload);
      });
  },
});

export const {
  searchMovie,
  setLocationFilter,
  setLanguageFilter,
  setGenreFilter,
  setStatusFilter,
  setSortBy,
  resetMovieFilters,
} = movieSlice.actions;

export default movieSlice.reducer;
