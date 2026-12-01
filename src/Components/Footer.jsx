import { faFilm } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import {
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaWhatsapp,
} from "react-icons/fa";
import { IoCall } from "react-icons/io5";
import { MdEmail } from "react-icons/md";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    Swal.fire({
      title: "Subscribed!",
      text: `Weekly showtime alerts will be sent to ${email}.`,
      icon: "success",
      confirmButtonText: "Awesome",
    });
    setEmail("");
  };

  return (
    <footer className="abhi-footer text-light py-5 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="abhi-brand-badge">
                <FontAwesomeIcon icon={faFilm} />
              </span>
              <h4 className="mb-0 fw-bold">
                Abhi<span style={{ color: "#fb7185" }}>Book</span>
              </h4>
            </div>
            <p className="text-secondary small">
              Your seamless movie ticket booking destination across India.
              Discover Now Showing &amp; Upcoming releases by city, language,
              and release date with interactive seat selection.
            </p>
            <p className="text-secondary small mb-0">
              All ticket prices shown in INR (₹) • Powered by React, Redux
              Toolkit &amp; JSON Server.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h5 className="mb-3 fw-semibold">Explore</h5>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li>
                <Link to="/" className="text-decoration-none text-secondary">
                  Movies
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  className="text-decoration-none text-secondary"
                >
                  Watchlist
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-decoration-none text-secondary"
                >
                  Booking Bag
                </Link>
              </li>
              <li>
                <Link
                  to="/bookings"
                  className="text-decoration-none text-secondary"
                >
                  My Tickets
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h5 className="mb-3 fw-semibold">Cities &amp; Formats</h5>
            <p className="mb-1 text-secondary small">
              Kochi • Bengaluru • Mumbai
            </p>
            <p className="mb-1 text-secondary small">
              Delhi • Chennai • Hyderabad
            </p>
            <p className="mb-0 text-secondary small">
              IMAX 3D • Dolby Atmos • 4DX • 2D
            </p>
          </div>

          <div className="col-lg-3">
            <h5 className="mb-3 fw-semibold">Showtime Alerts</h5>
            <form onSubmit={handleSubscribe} className="d-flex gap-2 mb-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="form-control form-control-sm abhi-input"
                required
              />
              <button type="submit" className="btn btn-sm abhi-btn-primary">
                Go
              </button>
            </form>
            <div className="d-flex gap-3 fs-5 text-secondary">
              <FaFacebook />
              <FaTwitter />
              <FaWhatsapp />
              <FaInstagram />
              <MdEmail />
              <IoCall />
            </div>
          </div>
        </div>

        <hr className="border-secondary opacity-25 my-4" />
        <p className="text-center text-secondary small mb-0">
          Copyright &copy; {new Date().getFullYear()} AbhiBook. Built with React,
          Redux Toolkit &amp; JSON Server.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
