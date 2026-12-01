import {
  faBackward,
  faCalendarDays,
  faClock,
  faFilterCircleXmark,
  faForward,
  faHeart,
  faLanguage,
  faLocationDot,
  faStar,
  faTicket,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useMemo, useState } from "react";
import Card from "react-bootstrap/Card";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import Header from "../Components/Header";
import MoviePoster from "../Components/MoviePoster";
import {
  getAllMovies,
  resetMovieFilters,
  setGenreFilter,
  setLanguageFilter,
  setSortBy,
  setStatusFilter,
} from "../redux/slices/movieSlice";
import { addToWatchlistAsync } from "../redux/slices/wishlistSlice";
import { formatINR, formatReleaseDate } from "../services/movieHelpers";

function Products() {
  const {
    loading,
    allMovies,
    dummyAllMovies,
    error,
    selectedLocation,
    selectedLanguage,
    selectedGenre,
    selectedStatus,
    sortBy,
    searchTerm,
  } = useSelector((state) => state.movieReducer);
  const userWishlist = useSelector((state) => state.wishlistReducer);
  const dispatch = useDispatch();

  // Pagination logic (8 movies per page)
  const [currentPage, setCurrentPage] = useState(1);
  const moviesPerPage = 8;
  const totalPages = Math.max(1, Math.ceil(allMovies.length / moviesPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const lastIndex = safePage * moviesPerPage;
  const firstIndex = lastIndex - moviesPerPage;
  const visibleMovies = allMovies.slice(firstIndex, lastIndex);

  useEffect(() => {
    if (dummyAllMovies.length === 0) {
      dispatch(getAllMovies());
    }
  }, [dispatch, dummyAllMovies.length]);

  const availableLanguages = useMemo(() => {
    const langs = new Set();
    dummyAllMovies.forEach((m) => {
      if (m.language) langs.add(m.language);
      m.languages?.forEach((l) => langs.add(l));
    });
    return ["All", ...Array.from(langs)];
  }, [dummyAllMovies]);

  const availableGenres = useMemo(() => {
    const genres = new Set();
    dummyAllMovies.forEach((m) => m.genres?.forEach((g) => genres.add(g)));
    return ["All", ...Array.from(genres)];
  }, [dummyAllMovies]);

  const spotlightMovie = useMemo(() => {
    return (
      allMovies.find((m) => m.status === "Now Showing") ||
      allMovies[0] ||
      dummyAllMovies[0]
    );
  }, [allMovies, dummyAllMovies]);

  const handleToggleWatchlist = (movie) => {
    const exists = userWishlist.some(
      (item) => String(item.movieId || item.id) === String(movie.id)
    );
    if (exists) {
      Swal.fire({
        title: "Already Added",
        text: "This movie is already in your Watchlist.",
        icon: "info",
      });
      return;
    }

    dispatch(addToWatchlistAsync(movie));
    Swal.fire({
      title: "Saved!",
      text: `${movie.title} added to your Watchlist.`,
      icon: "success",
      timer: 1400,
      showConfirmButton: false,
    });
  };

  return (
    <>
      <Header insideProduct={true} />

      <div className="container py-4">
        {/* Hero Spotlight */}
        {spotlightMovie && !loading && (
          <div
            className="abhi-hero mb-4"
            style={{
              backgroundImage: `url(${spotlightMovie.backdrop || spotlightMovie.poster})`,
            }}
          >
            <div className="abhi-hero-overlay p-4 p-md-5 d-flex flex-column justify-content-center">
              <div className="col-lg-7">
                <div className="d-flex flex-wrap gap-2 mb-3">
                  <span className="badge bg-danger px-3 py-2">
                    {spotlightMovie.status}
                  </span>
                  <span className="badge bg-dark border border-secondary px-3 py-2">
                    <FontAwesomeIcon
                      icon={faStar}
                      className="text-warning me-1"
                    />
                    {spotlightMovie.rating}/10 ({spotlightMovie.votes})
                  </span>
                  <span className="badge bg-dark border border-secondary px-3 py-2">
                    <FontAwesomeIcon
                      icon={faCalendarDays}
                      className="text-info me-1"
                    />
                    {formatReleaseDate(spotlightMovie.releaseDate)}
                  </span>
                </div>

                <h1 className="display-5 fw-bold text-white mb-2">
                  {spotlightMovie.title}
                </h1>
                <p className="text-light opacity-75 mb-3">
                  {spotlightMovie.tagline} — {spotlightMovie.description}
                </p>
                <p className="small text-info mb-4">
                  <FontAwesomeIcon icon={faLanguage} className="me-1" />
                  {spotlightMovie.languages?.join(" • ")} &nbsp;|&nbsp;{" "}
                  <FontAwesomeIcon icon={faLocationDot} className="me-1" />
                  {spotlightMovie.locations?.join(", ")}
                </p>

                <div className="d-flex flex-wrap gap-3">
                  <Link
                    to={`/movies/${spotlightMovie.id}`}
                    className="btn abhi-btn-primary btn-lg px-4"
                  >
                    <FontAwesomeIcon icon={faTicket} className="me-2" />
                    Book Tickets • From {formatINR(spotlightMovie.basePrice)}
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleWatchlist(spotlightMovie)}
                    className="btn btn-outline-light btn-lg"
                  >
                    <FontAwesomeIcon
                      icon={faHeart}
                      className={`me-2 ${
                        userWishlist.some(
                          (item) =>
                            String(item.movieId || item.id) ===
                            String(spotlightMovie.id)
                        )
                          ? "text-danger"
                          : ""
                      }`}
                    />
                    Watchlist
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar: Release Status, Language, Genre, Sort by Release Date */}
        <div className="abhi-panel p-3 p-md-4 mb-4">
          <div className="row g-3 align-items-center">
            <div className="col-lg-5">
              <div className="d-flex flex-wrap gap-2">
                {["All", "Now Showing", "Coming Soon"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      dispatch(setStatusFilter(status));
                      setCurrentPage(1);
                    }}
                    className={`abhi-chip ${
                      selectedStatus === status ? "active" : ""
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-sm-6 col-lg-3">
              <select
                aria-label="Filter by Genre"
                className="form-select form-select-sm abhi-select"
                value={selectedGenre}
                onChange={(e) => {
                  dispatch(setGenreFilter(e.target.value));
                  setCurrentPage(1);
                }}
              >
                {availableGenres.map((genre) => (
                  <option key={genre} value={genre} className="bg-dark">
                    {genre === "All" ? "All Genres" : genre}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-sm-6 col-lg-3">
              <select
                aria-label="Sort Movies"
                className="form-select form-select-sm abhi-select"
                value={sortBy}
                onChange={(e) => {
                  dispatch(setSortBy(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value="releaseDesc" className="bg-dark">
                  Release Date: Newest First
                </option>
                <option value="releaseAsc" className="bg-dark">
                  Release Date: Oldest First
                </option>
                <option value="ratingDesc" className="bg-dark">
                  Top Rated First
                </option>
                <option value="priceAsc" className="bg-dark">
                  Ticket Price: Low to High
                </option>
              </select>
            </div>

            <div className="col-lg-1 text-lg-end">
              <button
                type="button"
                title="Reset all filters"
                onClick={() => {
                  dispatch(resetMovieFilters());
                  setCurrentPage(1);
                }}
                className="btn btn-sm btn-outline-secondary w-100"
              >
                <FontAwesomeIcon icon={faFilterCircleXmark} />
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-3 border-top border-secondary border-opacity-25">
            <span className="small text-secondary me-1">
              <FontAwesomeIcon icon={faLanguage} className="me-1" />
              Languages:
            </span>
            {availableLanguages.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  dispatch(setLanguageFilter(lang));
                  setCurrentPage(1);
                }}
                className={`abhi-chip py-1 px-3 ${
                  selectedLanguage === lang ? "active" : ""
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Active Context Heading */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-0">
            Movies in{" "}
            <span style={{ color: "#fb7185" }}>{selectedLocation}</span>
          </h4>
          <span className="text-secondary small">
            Showing {visibleMovies.length} of {allMovies.length} movies
            {searchTerm ? ` matching "${searchTerm}"` : ""}
          </span>
        </div>

        {/* Movie Grid */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger mb-3" role="status" />
            <p className="text-secondary fw-semibold">
              Loading movies from AbhiBook server...
            </p>
          </div>
        ) : error ? (
          <div className="abhi-panel p-5 text-center border-danger">
            <h4 className="text-danger fw-bold mb-2">Server Unavailable</h4>
            <p className="text-secondary mb-3">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(getAllMovies())}
              className="btn abhi-btn-primary"
            >
              Retry Connection
            </button>
          </div>
        ) : allMovies.length > 0 ? (
          <div className="row g-4">
            {visibleMovies.map((movie) => {
              const inWatchlist = userWishlist.some(
                (item) =>
                  String(item.movieId || item.id) === String(movie.id)
              );

              return (
                <div key={movie.id} className="col-sm-6 col-lg-3">
                  <Card className="abhi-card h-100">
                    <div className="poster-wrapper">
                      <Link to={`/movies/${movie.id}`}>
                        <MoviePoster
                          src={movie.poster}
                          title={movie.title}
                          style={{
                            height: "310px",
                            width: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </Link>
                      <span
                        className={`badge poster-status-pill ${
                          movie.status === "Coming Soon"
                            ? "bg-warning text-dark"
                            : "bg-success"
                        }`}
                      >
                        {movie.status}
                      </span>
                      <span className="poster-rating-pill">
                        <FontAwesomeIcon
                          icon={faStar}
                          className="text-warning me-1"
                        />
                        {movie.rating}
                      </span>
                    </div>

                    <Card.Body className="d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                        <Card.Title className="fs-6 fw-bold mb-0 text-white">
                          {movie.title}
                        </Card.Title>
                        <span className="badge bg-dark border border-secondary text-light">
                          {movie.certification}
                        </span>
                      </div>

                      <p className="small text-secondary mb-2">
                        {movie.genres?.slice(0, 2).join(" • ")} &nbsp;•&nbsp;{" "}
                        <FontAwesomeIcon icon={faClock} className="me-1" />
                        {movie.duration}
                      </p>

                      <div className="small text-info mb-1">
                        <FontAwesomeIcon icon={faLanguage} className="me-1" />
                        {movie.language}
                        {movie.languages?.length > 1 &&
                          ` (+${movie.languages.length - 1})`}
                      </div>

                      <div className="small text-secondary mb-2">
                        <FontAwesomeIcon
                          icon={faCalendarDays}
                          className="me-1 text-warning"
                        />
                        Release: {formatReleaseDate(movie.releaseDate)}
                      </div>

                      <div className="small text-secondary mb-3 text-truncate">
                        <FontAwesomeIcon
                          icon={faLocationDot}
                          className="me-1 text-danger"
                        />
                        {movie.locations?.join(", ")}
                      </div>

                      <div className="mt-auto d-flex align-items-center justify-content-between gap-2 pt-2 border-top border-secondary border-opacity-25">
                        <span className="fw-bold text-white">
                          From {formatINR(movie.basePrice)}
                        </span>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleWatchlist(movie)}
                            title={
                              inWatchlist
                                ? "Already in Watchlist"
                                : "Add to Watchlist"
                            }
                            className={`btn btn-sm ${
                              inWatchlist
                                ? "btn-danger"
                                : "btn-outline-secondary text-light"
                            }`}
                          >
                            <FontAwesomeIcon icon={faHeart} />
                          </button>
                          <Link
                            to={`/movies/${movie.id}`}
                            className="btn btn-sm abhi-btn-primary"
                          >
                            Book
                          </Link>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="abhi-panel p-5 text-center">
            <h4 className="fw-bold mb-2">No Movies Match Your Filters</h4>
            <p className="text-secondary mb-3">
              Try changing the selected city, language, or search keyword.
            </p>
            <button
              type="button"
              onClick={() => {
                dispatch(resetMovieFilters());
                setCurrentPage(1);
              }}
              className="btn abhi-btn-primary"
            >
              Show All Movies
            </button>
          </div>
        )}

        {/* Pagination */}
        {allMovies.length > 0 && (
          <div className="d-flex justify-content-center align-items-center gap-3 my-5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="btn btn-outline-light"
            >
              <FontAwesomeIcon icon={faBackward} />
            </button>
            <span className="fs-5 fw-bold">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              className="btn btn-outline-light"
            >
              <FontAwesomeIcon icon={faForward} />
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default Products;
