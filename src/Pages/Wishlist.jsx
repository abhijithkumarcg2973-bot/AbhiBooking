import {
  faCalendarDays,
  faHeartCircleXmark,
  faStar,
  faTicket,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Card from "react-bootstrap/Card";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Header from "../Components/Header";
import MoviePoster from "../Components/MoviePoster";
import { removeWatchlistItemAsync } from "../redux/slices/wishlistSlice";
import { formatINR, formatReleaseDate } from "../services/movieHelpers";

function Wishlist() {
  const userWishlist = useSelector((state) => state.wishlistReducer);
  const dispatch = useDispatch();

  return (
    <>
      <Header />
      <div className="container py-5">
        {userWishlist?.length > 0 ? (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="fw-bold text-white mb-0">
                Your <span style={{ color: "#fb7185" }}>Watchlist</span> (
                {userWishlist.length})
              </h2>
              <Link to="/" className="btn btn-outline-light btn-sm">
                Browse More Movies
              </Link>
            </div>

            <div className="row g-4">
              {userWishlist.map((item) => (
                <div key={item.id} className="col-sm-6 col-lg-3">
                  <Card className="abhi-card h-100">
                    <div className="poster-wrapper">
                      <Link to={`/movies/${item.movieId || item.id}`}>
                        <MoviePoster
                          src={item.poster}
                          title={item.title}
                          style={{
                            height: "300px",
                            width: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </Link>
                      <span className="poster-rating-pill">
                        <FontAwesomeIcon
                          icon={faStar}
                          className="text-warning me-1"
                        />
                        {item.rating}
                      </span>
                    </div>

                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="fs-6 fw-bold text-white">
                        {item.title}
                      </Card.Title>
                      <p className="small text-info mb-1">{item.language}</p>
                      <p className="small text-secondary mb-3">
                        <FontAwesomeIcon
                          icon={faCalendarDays}
                          className="me-1 text-warning"
                        />
                        {formatReleaseDate(item.releaseDate)} • From{" "}
                        {formatINR(item.basePrice)}
                      </p>

                      <div className="mt-auto d-flex justify-content-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(removeWatchlistItemAsync(item.id))
                          }
                          className="btn btn-sm btn-outline-danger"
                          title="Remove from Watchlist"
                        >
                          <FontAwesomeIcon icon={faHeartCircleXmark} />
                        </button>
                        <Link
                          to={`/movies/${item.movieId || item.id}`}
                          className="btn btn-sm abhi-btn-primary flex-grow-1"
                        >
                          <FontAwesomeIcon icon={faTicket} className="me-2" />
                          Select Seats
                        </Link>
                      </div>
                    </Card.Body>
                  </Card>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="abhi-panel p-5 text-center my-4">
            <FontAwesomeIcon
              icon={faTicket}
              className="display-3 text-secondary mb-3"
            />
            <h2 className="fw-bold mb-2">Your Watchlist is Empty</h2>
            <p className="text-secondary mb-4">
              Save upcoming or now-showing movies to quickly jump in and pick
              your favorite seats.
            </p>
            <Link to="/" className="btn abhi-btn-primary px-4">
              Discover Movies
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

export default Wishlist;
