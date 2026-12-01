import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Route, Routes } from "react-router-dom";
import "./App.css";
import Footer from "./Components/Footer";
import Bookings from "./Pages/Bookings";
import Cart from "./Pages/Cart";
import PageNotFound from "./Pages/PageNotFound";
import Products from "./Pages/Products";
import View from "./Pages/View";
import Wishlist from "./Pages/Wishlist";
import { fetchBookings } from "./redux/slices/bookingSlice";
import { getAllMovies } from "./redux/slices/movieSlice";
import { fetchWatchlist } from "./redux/slices/wishlistSlice";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getAllMovies());
    dispatch(fetchWatchlist());
    dispatch(fetchBookings());
  }, [dispatch]);

  return (
    <>
      <Routes>
        <Route path="/" element={<Products />} />
        <Route path="/movies/:id" element={<View />} />
        <Route path="/products/:id" element={<View />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/*" element={<PageNotFound />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
