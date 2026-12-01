import {
  faArrowLeft,
  faCalendarDays,
  faClock,
  faFilm,
  faHeart,
  faLanguage,
  faLocationDot,
  faPlay,
  faStar,
  faTicket,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useMemo, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import Header from "../Components/Header";
import MoviePoster from "../Components/MoviePoster";
import SeatMap from "../Components/SeatMap";
import { addCart } from "../redux/slices/cartslice";
import { addMovieReview, getAllMovies } from "../redux/slices/movieSlice";
import { addToWatchlistAsync } from "../redux/slices/wishlistSlice";
import {
  buildShowKey,
  formatINR,
  formatReleaseDate,
  getUpcomingDates,
} from "../services/movieHelpers";

function View() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { dummyAllMovies, loading, selectedLocation } = useSelector(
    (state) => state.movieReducer
  );
  const userWishlist = useSelector((state) => state.wishlistReducer);
  const userCart = useSelector((state) => state.cartReducer);

  const movie = useMemo(
    () => dummyAllMovies.find((item) => String(item.id) === String(id)),
    [dummyAllMovies, id]
  );

  const upcomingDates = useMemo(() => getUpcomingDates(), []);

  const [selectedCity, setSelectedCity] = useState("");
  const [selectedTheater, setSelectedTheater] = useState("");
  const [selectedShowtime, setSelectedShowtime] = useState("");
  const [showDate, setShowDate] = useState(upcomingDates[0].iso);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [showTrailer, setShowTrailer] = useState(false);

  // Review form state
  const [reviewerName, setReviewerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    if (dummyAllMovies.length === 0) {
      dispatch(getAllMovies());
    }
  }, [dispatch, dummyAllMovies.length]);

  const city = useMemo(() => {
    if (!movie?.locations?.length) return "";
    if (selectedCity && movie.locations.includes(selectedCity)) {
      return selectedCity;
    }
    if (
      selectedLocation !== "All Cities" &&
      movie.locations.includes(selectedLocation)
    ) {
      return selectedLocation;
    }
    return movie.locations[0];
  }, [movie, selectedCity, selectedLocation]);

  const theatersInCity = useMemo(() => {
    if (!movie?.theaters) return [];
    return movie.theaters.filter((t) => t.location === city);
  }, [movie, city]);

  const activeTheater = useMemo(() => {
    if (theatersInCity.length === 0) return null;
    return (
      theatersInCity.find((t) => t.name === selectedTheater) ||
      theatersInCity[0]
    );
  }, [theatersInCity, selectedTheater]);

  const theaterName = activeTheater?.name || "";

  const showtime = useMemo(() => {
    if (!activeTheater?.showtimes?.length) return "";
    if (
      selectedShowtime &&
      activeTheater.showtimes.includes(selectedShowtime)
    ) {
      return selectedShowtime;
    }
    return activeTheater.showtimes[0];
  }, [activeTheater, selectedShowtime]);

  const showKey = buildShowKey(city, theaterName, showtime);
  const bookedSeatsForShow = movie?.bookedSeats?.[showKey] || [];

  const currentCartItemId = `${movie?.id}|${city}|${theaterName}|${showDate}|${showtime}`;
  const inCartSeatsForShow = useMemo(() => {
    const match = userCart.find((c) => c.cartItemId === currentCartItemId);
    return match ? match.seats.map((s) => s.seatId) : [];
  }, [userCart, currentCartItemId]);

  const inWatchlist = userWishlist.some(
    (item) =>
      String(item.movieId || item.id) === String(movie?.id)
  );

  const handleWishlist = () => {
    if (!movie) return;
    if (inWatchlist) {
      Swal.fire({
        title: "Already Added",
        text: "This movie is already in your Watchlist.",
        icon: "info",
        confirmButtonText: "OK",
      });
      return;
    }

    dispatch(addToWatchlistAsync(movie));
    Swal.fire({
      title: "Added to Watchlist",
      text: `${movie.title} saved to your Watchlist.`,
      icon: "success",
      confirmButtonText: "OK",
    });
  };

  const handleToggleSeat = (seatId, tier, price) => {
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.seatId === seatId);
      if (exists) {
        return prev.filter((s) => s.seatId !== seatId);
      }
      if (prev.length >= 8) {
        Swal.fire({
          title: "Seat Limit Reached",
          text: "You can select up to 8 seats per show.",
          icon: "warning",
          confirmButtonText: "OK",
        });
        return prev;
      }
      return [...prev, { seatId, tier, price }];
    });
  };

  const selectedTotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const handleAddToBookingBag = () => {
    if (!movie || !city || !theaterName || !showtime) return;
    if (selectedSeats.length === 0) {
      Swal.fire({
        title: "Select Seats First",
        text: "Please pick at least one seat from the cinema layout.",
        icon: "warning",
        confirmButtonText: "Got it",
      });
      return;
    }

    dispatch(
      addCart({
        cartItemId: currentCartItemId,
        movieId: String(movie.id),
        title: movie.title,
        poster: movie.poster,
        language: movie.language,
        format: activeTheater?.format || movie.formats?.[0] || "2D",
        location: city,
        theater: theaterName,
        date: showDate,
        showtime,
        seats: [...selectedSeats].sort((a, b) =>
          a.seatId.localeCompare(b.seatId)
        ),
      })
    );

    setSelectedSeats([]);

    Swal.fire({
      title: "Seats Added to Booking Bag!",
      text: `${selectedSeats.map((s) => s.seatId).join(", ")} for ${movie.title} (${formatINR(selectedTotal)})`,
      icon: "success",
      showCancelButton: true,
      confirmButtonText: "Go to Booking Bag",
      cancelButtonText: "Add More Shows",
    }).then((res) => {
      if (res.isConfirmed) {
        navigate("/cart");
      }
    });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!movie || !reviewerName.trim() || !reviewComment.trim()) return;
    const newReview = {
      reviewerName: reviewerName.trim(),
      rating: Number(reviewRating),
      comment: reviewComment.trim(),
      date: new Date().toISOString().split("T")[0],
    };
    const updatedReviews = [newReview, ...(movie.reviews || [])];
    await dispatch(addMovieReview({ movieId: movie.id, updatedReviews }));
    setReviewerName("");
    setReviewComment("");
    setReviewRating(5);
    Swal.fire({
      title: "Review Posted!",
      text: "Thank you for sharing your rating.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  if (loading && !movie) {
    return (
      <>
        <Header />
        <div className="container py-5 text-center">
          <div className="spinner-border text-danger" role="status" />
          <p className="text-secondary mt-3">Loading movie details...</p>
        </div>
      </>
    );
  }

  if (!movie) {
    return (
      <>
        <Header />
        <div className="container py-5 text-center">
          <h2 className="fw-bold mb-3">Movie Not Found</h2>
          <Link to="/" className="btn abhi-btn-primary">
            Back to Movies
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />

      <div className="container py-4">
        <Link
          to="/"
          className="btn btn-sm btn-outline-secondary text-light mb-3"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
          Back to All Movies
        </Link>

        {/* Movie Details Banner */}
        <div className="abhi-panel p-4 mb-4">
          <div className="row g-4 align-items-center">
            <div className="col-md-4 col-lg-3 text-center">
              <MoviePoster
                src={movie.poster}
                title={movie.title}
                className="img-fluid rounded-4 shadow"
                style={{ maxHeight: "390px", width: "100%", objectFit: "cover" }}
              />
            </div>

            <div className="col-md-8 col-lg-9">
              <div className="d-flex flex-wrap gap-2 mb-2">
                <span
                  className={`badge ${
                    movie.status === "Coming Soon"
                      ? "bg-warning text-dark"
                      : "bg-success"
                  }`}
                >
                  {movie.status}
                </span>
                <span className="badge bg-dark border border-secondary">
                  {movie.certification}
                </span>
                {movie.formats?.map((fmt) => (
                  <span key={fmt} className="badge bg-secondary">
                    {fmt}
                  </span>
                ))}
              </div>

              <h1 className="fw-bold text-white mb-1">{movie.title}</h1>
              <p className="fst-italic text-secondary mb-3">{movie.tagline}</p>

              <div className="d-flex flex-wrap gap-4 mb-3 small">
                <span>
                  <FontAwesomeIcon
                    icon={faStar}
                    className="text-warning me-1"
                  />
                  <strong>{movie.rating}/10</strong> ({movie.votes} votes)
                </span>
                <span>
                  <FontAwesomeIcon icon={faClock} className="text-info me-1" />
                  {movie.duration}
                </span>
                <span>
                  <FontAwesomeIcon
                    icon={faCalendarDays}
                    className="text-warning me-1"
                  />
                  Release: <strong>{formatReleaseDate(movie.releaseDate)}</strong>
                </span>
                <span>
                  <FontAwesomeIcon
                    icon={faLanguage}
                    className="text-info me-1"
                  />
                  {movie.languages?.join(", ")}
                </span>
              </div>

              <p className="text-light opacity-75 mb-3">{movie.description}</p>

              <div className="mb-3 small">
                <span className="text-secondary me-2">
                  <FontAwesomeIcon
                    icon={faLocationDot}
                    className="text-danger me-1"
                  />
                  Available Cities:
                </span>
                {movie.locations?.map((loc) => (
                  <span
                    key={loc}
                    className="badge bg-dark border border-secondary me-1"
                  >
                    {loc}
                  </span>
                ))}
              </div>

              {movie.cast?.length > 0 && (
                <div className="mb-4 small">
                  <span className="text-secondary me-2">Cast:</span>
                  {movie.cast.map((c) => (
                    <span
                      key={c.name}
                      className="badge bg-secondary bg-opacity-25 text-light me-2 mb-1"
                    >
                      {c.name} ({c.role})
                    </span>
                  ))}
                </div>
              )}

              <div className="d-flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowTrailer(true)}
                  className="btn btn-outline-info"
                >
                  <FontAwesomeIcon icon={faPlay} className="me-2" />
                  Watch Trailer
                </button>
                <button
                  type="button"
                  onClick={handleWishlist}
                  className={`btn ${
                    inWatchlist ? "btn-danger" : "btn-outline-light"
                  }`}
                >
                  <FontAwesomeIcon icon={faHeart} className="me-2" />
                  {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Showtime & Seat Selection (Option A) */}
        <div className="row g-4 mb-5">
          <div className="col-lg-5">
            <div className="abhi-panel p-4 h-100">
              <h4 className="fw-bold mb-3">
                <FontAwesomeIcon
                  icon={faFilm}
                  style={{ color: "#fb7185" }}
                  className="me-2"
                />
                1. Choose City, Date &amp; Showtime
              </h4>

              {/* City */}
              <div className="mb-3">
                <label className="form-label small text-secondary fw-semibold">
                  Location
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {movie.locations?.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        setSelectedCity(loc);
                        setSelectedTheater("");
                        setSelectedShowtime("");
                        setSelectedSeats([]);
                      }}
                      className={`abhi-chip ${city === loc ? "active" : ""}`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div className="mb-3">
                <label className="form-label small text-secondary fw-semibold">
                  Show Date
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {upcomingDates.map((d) => (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => {
                        setShowDate(d.iso);
                        setSelectedSeats([]);
                      }}
                      className={`abhi-chip ${showDate === d.iso ? "active" : ""}`}
                    >
                      <span className="d-block fw-bold">{d.dayLabel}</span>
                      <small className="opacity-75">{d.dateLabel}</small>
                    </button>
                  ))}
                </div>
              </div>

              {/* Theater & Showtimes */}
              <div className="mb-3">
                <label className="form-label small text-secondary fw-semibold">
                  Theaters in {city}
                </label>
                <div className="d-flex flex-column gap-3">
                  {theatersInCity.map((t) => (
                    <div
                      key={t.name}
                      className={`p-3 rounded-3 border ${
                        theaterName === t.name
                          ? "border-danger bg-dark"
                          : "border-secondary border-opacity-25"
                      }`}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <strong className="text-white">{t.name}</strong>
                        <span className="badge bg-info text-dark">
                          {t.format}
                        </span>
                      </div>
                      <div className="d-flex flex-wrap gap-2">
                        {t.showtimes.map((st) => {
                          const isSelectedShow =
                            theaterName === t.name && showtime === st;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                setSelectedTheater(t.name);
                                setSelectedShowtime(st);
                                setSelectedSeats([]);
                              }}
                              className={`btn btn-sm ${
                                isSelectedShow
                                  ? "abhi-btn-primary"
                                  : "btn-outline-success"
                              }`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Seat Summary */}
              <div className="p-3 rounded-3 bg-dark border border-secondary border-opacity-25 mt-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small text-secondary">Selected Seats</span>
                  <span className="fw-bold text-info">
                    {selectedSeats.length > 0
                      ? selectedSeats.map((s) => s.seatId).join(", ")
                      : "None"}
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="small text-secondary">Total Ticket Fare</span>
                  <span className="fs-4 fw-bold text-warning">
                    {formatINR(selectedTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddToBookingBag}
                  className="btn abhi-btn-primary w-100 py-2"
                >
                  <FontAwesomeIcon icon={faTicket} className="me-2" />
                  Add {selectedSeats.length || ""} Seat
                  {selectedSeats.length === 1 ? "" : "s"} to Booking Bag
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <h4 className="fw-bold mb-3">
              2. Pick Your Seats — {theaterName} ({showtime})
            </h4>
            <SeatMap
              basePrice={movie.basePrice}
              bookedSeats={bookedSeatsForShow}
              inCartSeats={inCartSeatsForShow}
              selectedSeats={selectedSeats.map((s) => s.seatId)}
              onToggleSeat={handleToggleSeat}
            />
          </div>
        </div>

        {/* Audience Reviews + Submit Review */}
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="abhi-panel p-4 h-100">
              <h4 className="fw-bold mb-3">
                Audience Reviews ({movie.reviews?.length || 0})
              </h4>
              {movie.reviews?.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {movie.reviews.map((rev, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-3 bg-dark border border-secondary border-opacity-25"
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <strong className="text-white">
                          {rev.reviewerName}
                        </strong>
                        <span className="badge bg-dark border border-warning text-warning">
                          <FontAwesomeIcon icon={faStar} className="me-1" />
                          {rev.rating}/5
                        </span>
                      </div>
                      <p className="mb-1 text-light opacity-75 small">
                        {rev.comment}
                      </p>
                      {rev.date && (
                        <small className="text-secondary">{rev.date}</small>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-secondary">
                  No reviews yet. Be the first to review {movie.title}!
                </p>
              )}
            </div>
          </div>

          <div className="col-lg-5">
            <div className="abhi-panel p-4">
              <h4 className="fw-bold mb-3">Rate &amp; Review</h4>
              <form onSubmit={handleSubmitReview}>
                <div className="mb-3">
                  <label className="form-label small text-secondary">
                    Your Name
                  </label>
                  <input
                    type="text"
                    className="form-control abhi-input"
                    placeholder="Enter your name"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small text-secondary">
                    Rating
                  </label>
                  <select
                    className="form-select abhi-select"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(e.target.value)}
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r} className="bg-dark">
                        {r} Star{r > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label small text-secondary">
                    Your Review
                  </label>
                  <textarea
                    rows="3"
                    className="form-control abhi-input"
                    placeholder="What did you think about the movie?"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn abhi-btn-primary w-100">
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Trailer Modal */}
      <Modal
        show={showTrailer}
        onHide={() => setShowTrailer(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton className="bg-dark text-white border-secondary">
          <Modal.Title>{movie.title} — Official Trailer</Modal.Title>
        </Modal.Header>
        <Modal.Body className="bg-dark p-0">
          <div className="ratio ratio-16x9">
            <iframe
              src={showTrailer ? movie.trailerUrl : ""}
              title={`${movie.title} Trailer`}
              allowFullScreen
            />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default View;
