import {
  faCheckCircle,
  faTag,
  faTicket,
  faTrash,
  faUtensils,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Header from "../Components/Header";
import MoviePoster from "../Components/MoviePoster";
import { createBookingAsync } from "../redux/slices/bookingSlice";
import {
  emptyCart,
  removeCartItem,
  removeSeatFromCart,
} from "../redux/slices/cartslice";
import { updateMovieBookedSeats } from "../redux/slices/movieSlice";
import {
  buildShowKey,
  formatINR,
  generateBookingCode,
  SNACK_COMBOS,
} from "../services/movieHelpers";

function Cart() {
  const userCart = useSelector((state) => state.cartReducer);
  const { dummyAllMovies } = useSelector((state) => state.movieReducer);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [selectedComboId, setSelectedComboId] = useState("none");
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const totalTickets = userCart.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0
  );
  const ticketSubtotal = userCart.reduce(
    (sum, item) => sum + (item.totalPrice || 0),
    0
  );
  const convenienceFee = totalTickets * 25;
  const snackCombo =
    SNACK_COMBOS.find((c) => c.id === selectedComboId) || SNACK_COMBOS[0];

  let discount = 0;
  if (appliedPromo === "ABHI10") {
    discount = Math.round(ticketSubtotal * 0.1);
  } else if (appliedPromo === "MOVIE50" && ticketSubtotal >= 300) {
    discount = 50;
  }

  const grandTotal = Math.max(
    0,
    ticketSubtotal + convenienceFee + snackCombo.price - discount
  );

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === "ABHI10" || code === "MOVIE50") {
      setAppliedPromo(code);
      Swal.fire({
        title: "Promo Applied!",
        text:
          code === "ABHI10"
            ? "10% discount applied on ticket fare."
            : "₹50 instant discount applied!",
        icon: "success",
        timer: 1400,
        showConfirmButton: false,
      });
    } else {
      setAppliedPromo("");
      Swal.fire({
        title: "Invalid Code",
        text: "Try ABHI10 (10% off) or MOVIE50 (₹50 off on ₹300+).",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (userCart.length === 0) return;

    if (!customerName.trim() || !customerEmail.trim()) {
      Swal.fire({
        title: "Details Required",
        text: "Please enter your name and email to receive your e-ticket.",
        icon: "warning",
        confirmButtonText: "OK",
      });
      return;
    }

    setIsProcessing(true);
    try {
      // Group seat updates per movie so sequential patches never overwrite each other
      const movieSeatsMap = new Map();

      for (const item of userCart) {
        const movie = dummyAllMovies.find(
          (m) => String(m.id) === String(item.movieId)
        );
        const currentBooked =
          movieSeatsMap.get(String(item.movieId)) ||
          JSON.parse(JSON.stringify(movie?.bookedSeats || {}));

        const key = buildShowKey(item.location, item.theater, item.showtime);
        const existingForShow = currentBooked[key] || [];
        const newSeatIds = item.seats.map((s) => s.seatId);
        currentBooked[key] = Array.from(
          new Set([...existingForShow, ...newSeatIds])
        );

        movieSeatsMap.set(String(item.movieId), currentBooked);
      }

      // Persist booked seats to db.json
      for (const [movieId, bookedSeats] of movieSeatsMap.entries()) {
        await dispatch(
          updateMovieBookedSeats({ movieId, bookedSeats })
        ).unwrap();
      }

      // Create booking record(s) in db.json
      const bookingCode = generateBookingCode();
      for (let i = 0; i < userCart.length; i++) {
        const item = userCart[i];
        const isFirst = i === 0;
        const itemFee = item.quantity * 25;
        const itemTotal =
          item.totalPrice +
          itemFee +
          (isFirst ? snackCombo.price - discount : 0);

        await dispatch(
          createBookingAsync({
            bookingCode:
              userCart.length > 1 ? `${bookingCode}-${i + 1}` : bookingCode,
            customerName: customerName.trim(),
            customerEmail: customerEmail.trim(),
            movieId: item.movieId,
            title: item.title,
            poster: item.poster,
            language: item.language,
            format: item.format,
            location: item.location,
            theater: item.theater,
            date: item.date,
            showtime: item.showtime,
            seats: item.seats,
            snackCombo: isFirst ? snackCombo.label : "No Snacks",
            discount: isFirst ? discount : 0,
            totalPaid: Math.max(0, itemTotal),
            bookedAt: new Date().toISOString(),
          })
        ).unwrap();
      }

      dispatch(emptyCart());

      await Swal.fire({
        title: "Tickets Confirmed!",
        html: `Booking ID <strong>${bookingCode}</strong> confirmed for <strong>${customerName}</strong>.<br/>Total Paid: <strong>${formatINR(grandTotal)}</strong>`,
        icon: "success",
        confirmButtonText: "View My Tickets",
      });

      navigate("/bookings");
    } catch {
      Swal.fire({
        title: "Checkout Failed",
        text: "Could not save booking. Ensure JSON Server is running on port 3001.",
        icon: "error",
        confirmButtonText: "OK",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Header />
      <div className="container py-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-white mb-0">
            Booking <span style={{ color: "#fb7185" }}>Bag</span>
          </h2>
          <Link to="/" className="btn btn-outline-light btn-sm">
            Browse More Movies
          </Link>
        </div>

        {userCart.length > 0 ? (
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="abhi-panel p-3 p-md-4">
                <div className="table-responsive">
                  <table className="table abhi-table align-middle mb-0">
                    <thead>
                      <tr className="text-secondary small text-uppercase">
                        <th>#</th>
                        <th>Movie &amp; Show</th>
                        <th>Seats</th>
                        <th>Fare</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userCart.map((item, idx) => (
                        <tr key={item.cartItemId}>
                          <td className="fw-bold">{idx + 1}</td>
                          <td>
                            <div className="d-flex align-items-center gap-3">
                              <MoviePoster
                                src={item.poster}
                                title={item.title}
                                className="rounded"
                                style={{
                                  width: "54px",
                                  height: "74px",
                                  objectFit: "cover",
                                }}
                              />
                              <div>
                                <Link
                                  to={`/movies/${item.movieId}`}
                                  className="fw-bold text-white text-decoration-none d-block"
                                >
                                  {item.title}
                                </Link>
                                <small className="text-info d-block">
                                  {item.language} • {item.format}
                                </small>
                                <small className="text-secondary d-block">
                                  {item.theater}, {item.location}
                                </small>
                                <small className="text-warning">
                                  {item.date} • {item.showtime}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex flex-wrap gap-1">
                              {item.seats.map((seat) => (
                                <span
                                  key={seat.seatId}
                                  className="badge bg-success bg-opacity-25 border border-success text-light d-inline-flex align-items-center gap-1 px-2 py-1"
                                >
                                  {seat.seatId}
                                  <button
                                    type="button"
                                    aria-label={`Remove seat ${seat.seatId}`}
                                    onClick={() =>
                                      dispatch(
                                        removeSeatFromCart({
                                          cartItemId: item.cartItemId,
                                          seatId: seat.seatId,
                                        })
                                      )
                                    }
                                    className="btn btn-link p-0 text-warning lh-1"
                                  >
                                    <FontAwesomeIcon icon={faXmark} size="xs" />
                                  </button>
                                </span>
                              ))}
                            </div>
                            <small className="text-secondary d-block mt-1">
                              {item.quantity} ticket
                              {item.quantity > 1 ? "s" : ""}
                            </small>
                          </td>
                          <td className="fw-bold text-warning">
                            {formatINR(item.totalPrice)}
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() =>
                                dispatch(removeCartItem(item.cartItemId))
                              }
                              className="btn btn-sm btn-outline-danger"
                              title="Remove Show"
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="d-flex flex-wrap justify-content-end gap-3 mt-4 pt-3 border-top border-secondary border-opacity-25">
                  <button
                    type="button"
                    onClick={() => dispatch(emptyCart())}
                    className="btn btn-outline-danger"
                  >
                    EMPTY BAG
                  </button>
                  <Link to="/" className="btn btn-outline-info">
                    BOOK MORE SHOWS
                  </Link>
                </div>
              </div>

              {/* Snacks & Combos */}
              <div className="abhi-panel p-4 mt-4">
                <h5 className="fw-bold mb-3">
                  <FontAwesomeIcon
                    icon={faUtensils}
                    className="text-warning me-2"
                  />
                  Add Theater Snacks &amp; Combos
                </h5>
                <div className="row g-2">
                  {SNACK_COMBOS.map((combo) => (
                    <div key={combo.id} className="col-sm-6">
                      <button
                        type="button"
                        onClick={() => setSelectedComboId(combo.id)}
                        className={`w-100 text-start p-3 rounded-3 border ${
                          selectedComboId === combo.id
                            ? "border-danger bg-dark text-white"
                            : "border-secondary border-opacity-25 bg-transparent text-secondary"
                        }`}
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="fw-semibold small">
                            {combo.label}
                          </span>
                          <span className="fw-bold text-warning">
                            {combo.price === 0 ? "₹0" : formatINR(combo.price)}
                          </span>
                        </div>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order & Checkout Summary */}
            <div className="col-lg-4">
              <div className="abhi-panel p-4">
                <h4 className="fw-bold mb-3">Booking Summary</h4>

                <form onSubmit={handleApplyPromo} className="mb-3">
                  <label className="form-label small text-secondary">
                    <FontAwesomeIcon icon={faTag} className="me-1" />
                    Promo Code (Try <code>ABHI10</code> or <code>MOVIE50</code>)
                  </label>
                  <div className="input-group input-group-sm">
                    <input
                      type="text"
                      className="form-control abhi-input text-uppercase"
                      placeholder="Enter promo code"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                    />
                    <button type="submit" className="btn btn-outline-info">
                      Apply
                    </button>
                  </div>
                </form>

                <div className="d-flex flex-column gap-2 small border-top border-bottom border-secondary border-opacity-25 py-3 my-3">
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary">
                      Tickets ({totalTickets})
                    </span>
                    <span>{formatINR(ticketSubtotal)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-secondary">
                      Convenience Fee (₹25 × {totalTickets})
                    </span>
                    <span>{formatINR(convenienceFee)}</span>
                  </div>
                  {snackCombo.price > 0 && (
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary">Snacks Combo</span>
                      <span>{formatINR(snackCombo.price)}</span>
                    </div>
                  )}
                  {discount > 0 && (
                    <div className="d-flex justify-content-between text-success">
                      <span>Promo ({appliedPromo})</span>
                      <span>-{formatINR(discount)}</span>
                    </div>
                  )}
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4">
                  <span className="fs-5 fw-bold">Total Payable</span>
                  <span className="fs-3 fw-bold text-warning">
                    {formatINR(grandTotal)}
                  </span>
                </div>

                <form onSubmit={handleCheckout}>
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control form-control-sm abhi-input"
                      placeholder="Full Name for E-Ticket"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <input
                      type="email"
                      className="form-control form-control-sm abhi-input"
                      placeholder="Email for Ticket Confirmation"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="btn abhi-btn-primary w-100 py-2 fw-bold"
                  >
                    <FontAwesomeIcon icon={faCheckCircle} className="me-2" />
                    {isProcessing
                      ? "Confirming..."
                      : `CONFIRM & PAY ${formatINR(grandTotal)}`}
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          <div className="abhi-panel p-5 text-center my-4">
            <FontAwesomeIcon
              icon={faTicket}
              className="display-3 text-secondary mb-3"
            />
            <h2 className="fw-bold mb-2">Your Booking Bag is Empty</h2>
            <p className="text-secondary mb-4">
              Choose a movie, pick your favorite showtime, and select seats from
              the interactive cinema map.
            </p>
            <Link to="/" className="btn abhi-btn-primary px-4">
              Explore Now Showing
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

export default Cart;
