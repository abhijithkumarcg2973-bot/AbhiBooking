import { useState } from "react";
import { getFallbackPoster } from "../services/movieHelpers";

function MoviePoster({ src, title, className = "", style = {} }) {
  const [failed, setFailed] = useState(false);

  return (
    <img
      src={failed || !src ? getFallbackPoster(title) : src}
      alt={title || "Movie Poster"}
      className={className}
      style={style}
      onError={() => setFailed(true)}
    />
  );
}

export default MoviePoster;
