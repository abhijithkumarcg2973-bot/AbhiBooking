import {
  faFilm,
  faHeart,
  faLocationDot,
  faMagnifyingGlass,
  faReceipt,
  faTicket,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Badge from "react-bootstrap/Badge";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import {
  searchMovie,
  setLocationFilter,
} from "../redux/slices/movieSlice";
import { CITIES } from "../services/movieHelpers";

function Header({ insideProduct }) {
  const userWishlist = useSelector((state) => state.wishlistReducer);
  const userCart = useSelector((state) => state.cartReducer);
  const { items: userBookings } = useSelector((state) => state.bookingReducer);
  const { selectedLocation, searchTerm } = useSelector(
    (state) => state.movieReducer
  );
  const dispatch = useDispatch();

  const totalSeatsInCart = userCart.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0
  );

  return (
    <Navbar expand="lg" fixed="top" variant="dark" className="abhi-navbar py-2">
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2 fw-bold fs-4 text-white">
          <span className="abhi-brand-badge">
            <FontAwesomeIcon icon={faFilm} />
          </span>
          <span>
            Abhi<span style={{ color: "#fb7185" }}>Book</span>
          </span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="abhibook-navbar" />

        <Navbar.Collapse id="abhibook-navbar" className="gap-3 mt-2 mt-lg-0">
          <div className="d-flex align-items-center gap-2 ms-lg-3">
            <FontAwesomeIcon
              icon={faLocationDot}
              style={{ color: "#fb7185" }}
            />
            <select
              aria-label="Select City"
              className="form-select form-select-sm abhi-select"
              style={{ width: "145px" }}
              value={selectedLocation}
              onChange={(e) => dispatch(setLocationFilter(e.target.value))}
            >
              {CITIES.map((city) => (
                <option key={city} value={city} className="bg-dark text-light">
                  {city}
                </option>
              ))}
            </select>
          </div>

          {insideProduct && (
            <div className="position-relative flex-grow-1 my-2 my-lg-0" style={{ maxWidth: "340px" }}>
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="position-absolute top-50 translate-middle-y ms-3 text-secondary"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => dispatch(searchMovie(e.target.value))}
                className="form-control form-control-sm abhi-input ps-5 rounded-pill"
                placeholder="Search movies, genres, languages..."
              />
            </div>
          )}

          <Nav className="ms-auto align-items-lg-center gap-2 gap-lg-3">
            <NavLink
              to="/wishlist"
              className={({ isActive }) =>
                `btn btn-sm d-inline-flex align-items-center gap-2 ${
                  isActive ? "btn-danger" : "btn-outline-light"
                }`
              }
            >
              <FontAwesomeIcon icon={faHeart} className="text-danger" />
              <span>Watchlist</span>
              <Badge bg="secondary">{userWishlist?.length || 0}</Badge>
            </NavLink>

            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `btn btn-sm d-inline-flex align-items-center gap-2 ${
                  isActive ? "abhi-btn-primary" : "btn-outline-light"
                }`
              }
            >
              <FontAwesomeIcon icon={faTicket} className="text-warning" />
              <span>Booking Bag</span>
              <Badge bg="danger">{totalSeatsInCart}</Badge>
            </NavLink>

            <NavLink
              to="/bookings"
              className={({ isActive }) =>
                `btn btn-sm d-inline-flex align-items-center gap-2 ${
                  isActive ? "btn-info text-dark fw-semibold" : "btn-outline-info"
                }`
              }
            >
              <FontAwesomeIcon icon={faReceipt} />
              <span>My Tickets</span>
              <Badge bg="dark">{userBookings?.length || 0}</Badge>
            </NavLink>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Header;
