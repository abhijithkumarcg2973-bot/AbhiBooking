import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "abhibook_cart";

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

const cartSlice = createSlice({
  name: "cart",
  initialState: loadInitialCart(),
  reducers: {
    addCart: (state, action) => {
      const incoming = action.payload;
      const existing = state.find(
        (item) => item.cartItemId === incoming.cartItemId
      );
      if (existing) {
        const existingSeatIds = new Set(existing.seats.map((s) => s.seatId));
        const mergedSeats = [
          ...existing.seats,
          ...incoming.seats.filter((s) => !existingSeatIds.has(s.seatId)),
        ];
        existing.seats = mergedSeats;
        existing.quantity = mergedSeats.length;
        existing.totalPrice = mergedSeats.reduce((sum, s) => sum + s.price, 0);
      } else {
        state.push({
          ...incoming,
          quantity: incoming.seats.length,
          totalPrice: incoming.seats.reduce((sum, s) => sum + s.price, 0),
        });
      }
      saveCart(state);
    },
    removeSeatFromCart: (state, action) => {
      const { cartItemId, seatId } = action.payload;
      const target = state.find((item) => item.cartItemId === cartItemId);
      if (!target) return state;
      const updatedSeats = target.seats.filter((s) => s.seatId !== seatId);
      if (updatedSeats.length === 0) {
        const filtered = state.filter((item) => item.cartItemId !== cartItemId);
        saveCart(filtered);
        return filtered;
      }
      target.seats = updatedSeats;
      target.quantity = updatedSeats.length;
      target.totalPrice = updatedSeats.reduce((sum, s) => sum + s.price, 0);
      saveCart(state);
      return state;
    },
    removeCartItem: (state, action) => {
      const filtered = state.filter(
        (item) => item.cartItemId !== action.payload
      );
      saveCart(filtered);
      return filtered;
    },
    emptyCart: () => {
      saveCart([]);
      return [];
    },
  },
});

export const { addCart, removeSeatFromCart, removeCartItem, emptyCart } =
  cartSlice.actions;
export default cartSlice.reducer;
