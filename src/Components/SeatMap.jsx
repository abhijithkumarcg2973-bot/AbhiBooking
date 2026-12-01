import React from "react";
import {
  formatINR,
  getSeatDetails,
  SEAT_COLS,
  SEAT_ROWS,
} from "../services/movieHelpers";

function SeatMap({
  basePrice,
  bookedSeats = [],
  inCartSeats = [],
  selectedSeats = [],
  onToggleSeat,
}) {
  const bookedSet = new Set(bookedSeats);
  const inCartSet = new Set(inCartSeats);
  const selectedSet = new Set(selectedSeats);

  return (
    <div className="abhi-panel p-3 p-md-4">
      <div className="text-center mb-4">
        <div className="cinema-screen mb-2" />
        <small className="text-secondary text-uppercase tracking-wide">
          All eyes this way — Cinema Screen
        </small>
      </div>

      <div className="d-flex flex-column gap-2 align-items-center overflow-auto pb-2">
        {SEAT_ROWS.map((rowMeta, idx) => {
          const { tier, price } = getSeatDetails(rowMeta.row, basePrice);
          const showTierHeader =
            idx === 0 || SEAT_ROWS[idx - 1].tier !== rowMeta.tier;

          return (
            <React.Fragment key={rowMeta.row}>
              {showTierHeader && (
                <div className="w-100 text-center mt-2 mb-1">
                  <span className="badge bg-dark border border-secondary text-light px-3 py-1">
                    {tier} — {formatINR(price)}
                  </span>
                </div>
              )}

              <div className="d-flex align-items-center gap-1 gap-sm-2">
                <span
                  className="text-secondary fw-bold small text-center"
                  style={{ width: "20px" }}
                >
                  {rowMeta.row}
                </span>

                {SEAT_COLS.map((col) => {
                  const seatId = `${rowMeta.row}${col}`;
                  const isBooked = bookedSet.has(seatId);
                  const isInCart = inCartSet.has(seatId);
                  const isSelected = selectedSet.has(seatId);
                  const isVip = rowMeta.row === "F";

                  return (
                    <React.Fragment key={seatId}>
                      {col === 6 && <span className="seat-aisle" />}
                      <button
                        type="button"
                        disabled={isBooked || isInCart}
                        onClick={() => onToggleSeat(seatId, tier, price)}
                        title={
                          isBooked
                            ? `${seatId} — Already Booked`
                            : isInCart
                              ? `${seatId} — Already in Booking Bag`
                              : `${seatId} (${tier} • ${formatINR(price)})`
                        }
                        className={`seat-btn ${isVip ? "vip" : ""} ${
                          isBooked || isInCart
                            ? "booked"
                            : isSelected
                              ? "selected"
                              : ""
                        }`}
                      >
                        {col}
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <div className="d-flex flex-wrap justify-content-center gap-4 mt-4 pt-3 border-top border-secondary border-opacity-25 small">
        <div className="d-flex align-items-center gap-2">
          <span className="seat-btn" style={{ width: "22px", height: "22px" }} />
          <span className="text-secondary">Available</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span
            className="seat-btn vip"
            style={{ width: "22px", height: "22px" }}
          />
          <span className="text-secondary">VIP Recliner</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span
            className="seat-btn selected"
            style={{ width: "22px", height: "22px" }}
          />
          <span className="text-secondary">Selected</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span
            className="seat-btn booked"
            style={{ width: "22px", height: "22px" }}
          />
          <span className="text-secondary">Sold / In Bag</span>
        </div>
      </div>
    </div>
  );
}

export default SeatMap;
