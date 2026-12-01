import { configureStore } from "@reduxjs/toolkit";
import movieSlice from "./slices/movieSlice";
import wishlistSlice from "./slices/wishlistSlice";
import cartSlice from "./slices/cartslice";
import bookingSlice from "./slices/bookingSlice";

const cartStore = configureStore({
  reducer: {
    movieReducer: movieSlice,
    wishlistReducer: wishlistSlice,
    cartReducer: cartSlice,
    bookingReducer: bookingSlice,
  },
});

export default cartStore;
