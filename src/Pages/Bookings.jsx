import {
  faCalendarDays,
  faLocationDot,
  faQrcode,
  faReceipt,
  faTicket,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import Header from "../Components/Header";
import MoviePoster from "../Components/MoviePoster";
import { cancelBookingAsync } from "../redux/slices/bookingSlice";
import { updateMovieBookedSeats } from "../redux/slices/movieSlice";
import { buildShowKey, formatINR } from "../services/movieHelpers";

function Bookings() {
  const { items: bookings, loading } = useSelector(
    (state) => state.bookingReducer
  );
  const { dummyAllMovies } = useSelector((state) => state.movieReducer);
  const dispatch = useDispatch();

  const handleCancelBooking = (booking) => {
    Swal.fire({
      title: "Cancel This Ticket?",
      text: `Booking ${booking.bookingCode} for ${booking.title} will be cancelled and seats freed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Yes, Cancel Ticket",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        const movie = dummyAllMovies.find(
          (m) => String(m.id) === String(booking.movieId)
        );
        if (movie) {
          const updatedBookedSeats = { ...(movie.bookedSeats || {}) };
          const key = buildShowKey(
            booking.location,
            booking.theater,
            booking.showtime
          );
          const seatsToRelease = new Set(
            (booking.seats || []).map((s) => s.seatId)
          );
          updatedBookedSeats[key] = (updatedBookedSeats[key] || []).filter(
            (seatId) => !seatsToRelease.has(seatId)
          );
          await dispatch(
            updateMovieBookedSeats({
              movieId: movie.id,
              bookedSeats: updatedBookedSeats,
            })
          ).unwrap();
        }
        await dispatch(cancelBookingAsync(booking.id)).unwrap();
        Swal.fire({
          title: "Cancelled",
          text: "Your seats have been released.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch {
        Swal.fire({
          title: "Error",
          text: "Could not cancel booking right now.",
          icon: "error",
        });
      }
    });
  };

  return (
    <>
      <Header />
      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-white mb-0">
            <FontAwesomeIcon
              icon={faReceipt}
              style={{ color: "#fb7185" }}
              className="me-2"
            />
            My Confirmed Tickets
          </h2>
          <Link to="/" className="btn btn-outline-light btn-sm">
            Book Another Movie
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status" />
          </div>
        ) : bookings.length > 0 ? (
          <div className="row g-4">
            {bookings.map((b) => (
              <div key={b.id} className="col-lg-6">
                <div className="ticket-stub p-4 h-100">
                  <div className="d-flex gap-3">
                    <MoviePoster
                      src={b.poster}
                      title={b.title}
                      className="rounded-3"
                      style={{
                        width: "85px",
                        height: "120px",
                        objectFit: "cover",
                      }}
                    />

                    <div className="flex-grow-1">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <h5 className="fw-bold text-white mb-1">{b.title}</h5>
                        <span className="badge bg-success">CONFIRMED</span>
                      </div>

                      <p className="small text-info mb-1">
                        {b.language} • {b.format}
                      </p>
                      <p className="small text-secondary mb-1">
                        <FontAwesomeIcon
                          icon={faLocationDot}
                          className="text-danger me-1"
                        />
                        {b.theater}, {b.location}
                      </p>
                      <p className="small text-warning mb-2">
                        <FontAwesomeIcon
                          icon={faCalendarDays}
                          className="me-1"
                        />
                        {b.date} • {b.showtime}
                      </p>
                      <div className="d-flex flex-wrap gap-1">
                        {b.seats?.map((s) => (
                          <span
                            key={s.seatId}
                            className="badge bg-dark border border-info text-info"
                          >
                            {s.seatId}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <hr className="border-secondary opacity-25 my-3" />

                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                    <div>
                      <span className="text-secondary d-block">
                        <FontAwesomeIcon icon={faQrcode} className="me-1" />
                        Booking ID:{" "}
                        <strong className="text-white">{b.bookingCode}</strong>
                      </span>
                      <span className="text-secondary">
                        Pass for {b.customerName} ({b.snackCombo})
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-3">
                      <span className="fs-5 fw-bold text-warning">
                        {formatINR(b.totalPaid)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(b)}
                        className="btn btn-sm btn-outline-danger"
                      >
                        <FontAwesomeIcon icon={faTrashCan} className="me-1" />
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="abhi-panel p-5 text-center my-4">
            <FontAwesomeIcon
              icon={faTicket}
              className="display-3 text-secondary mb-3"
            />
            <h2 className="fw-bold mb-2">No Booked Tickets Yet</h2>
            <p className="text-secondary mb-4">
              Once you confirm seats in your Booking Bag, your e-tickets will
              appear here.
            </p>
            <Link to="/" className="btn abhi-btn-primary px-4">
              Book Your First Show
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

export default Bookings;
