import { useState } from "react";
import { Link } from "react-router";
import { sampleCafes } from "../data/sampleCafes";



function Cafe() {
  const [search, setSearch] = useState("");

 const filteredCafes = sampleCafes.filter((cafe) =>
  `${cafe.name} ${cafe.neighborhood}`
    .toLowerCase()
    .includes(search.toLowerCase())
);

  return (
    <main className="cafe-page">
      <h1>Browse Cafés</h1>

      <div className="search-row">
  <input
    className="cafe-search"
    type="search"
    placeholder="Search by name or location"
    value={search}
    onChange={(event) => setSearch(event.target.value)}
  />

  <button className="search-button" type="button" aria-label="Search">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10" cy="10" r="6" />
      <line x1="15" y1="15" x2="21" y2="21" />
    </svg>
  </button>
</div>

      <section className="cafe-grid">
        {filteredCafes.map((cafe) => (
          <article className="cafe-card" key={cafe.id}>
  <img src="/cafe-image.jpg" alt={cafe.name} />

  <div className="cafe-card-content">
    <h2>{cafe.name}</h2>

    <p>Location: {cafe.neighborhood}</p>

    <p className="price">
      Price: {"$".repeat(cafe.price_level)}
    </p>

    <p className="cafe-rating">
      {cafe.average_rating === null ? (
        "No rating yet"
      ) : (
        <>
          <span className="stars">★★★★★</span>{" "}
          {cafe.average_rating}
        </>
      )}
    </p>

    <Link to="/cafe-details" className="details-button">
      See details
    </Link>
  </div>
</article>
        ))}
      </section>

      {filteredCafes.length === 0 && (
        <p className="no-cafes">No cafés found.</p>
      )}
    </main>
  );
}

export default Cafe;