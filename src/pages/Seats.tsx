import React, { useEffect, useState } from "react";
import { getSeats } from "../api.ts";
import { useParams } from "react-router-dom";

export default function Seats() {
  const [seats, setSeats] = useState([]);
  const { id } = useParams();
  useEffect(() => {
    if (id) {
      getSeats(id).then(setSeats);
    }
  }, [id]);

  if (!id) {
    return <div>No segment ID provided</div>;
  }

  if (seats.length === 0) {
    return <div>Loading seats...</div>;
  }

  return (
    <div>
      <div>
        {seats.map((seat) => (
          <button key={seat.seatId} disabled={seat.isBlocked}>
            {seat.seatId}
          </button>
        ))}
      </div>
    </div>
  );
}
