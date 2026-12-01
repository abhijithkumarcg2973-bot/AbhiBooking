import { faFilm } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";
import Header from "../Components/Header";

function PageNotFound() {
  return (
    <>
      <Header />
      <div
        style={{ minHeight: "75vh" }}
        className="d-flex justify-content-center align-items-center flex-column text-center px-3"
      >
        <FontAwesomeIcon
          icon={faFilm}
          className="display-1 mb-3"
          style={{ color: "#fb7185" }}
        />
        <h1 className="display-4 fw-bold text-white">404 — Reel Missing</h1>
        <p className="text-secondary mb-4">
          Looks like the showtime or page you are looking for is not on screen.
        </p>
        <Link to="/" className="btn abhi-btn-primary px-4">
          BACK TO ABHIBOOK HOME
        </Link>
      </div>
    </>
  );
}

export default PageNotFound;
