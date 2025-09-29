import React, { useEffect, useState } from "react";
import { getItineraries, getSegments } from "../api.ts";
import { Link, useParams } from "react-router-dom";
export default function Itinerary() {
  const { id } = useParams();

  const [itinerary, setItinerary] = useState(null);
  const [segments, setSegments] = useState(null);

  useEffect(() => {
    async function fetchData() {
      const its = await getItineraries();
      getSegments().then(setSegments);
      const found = its.find((it) => it.id === id);
      setItinerary(found);
    }
    fetchData();
  }, [id]);

  if (!itinerary || !segments) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Itinerary Details</h1>
      {itinerary.segments.map((segId) => {
        const seg = segments.find((s) => s.id === segId);
        return (
          <div key={segId}>
            <h3>
              {seg.carrier} {seg.flightNumber}
            </h3>
            <p>
              {seg.originIata} - {seg.destinationIata}
            </p>
            <p>Departure: {seg.departUtc}</p>
            <p>Arrival: {seg.arriveUtc}</p>
            <p>Aircraft: {seg.aircraft}</p>
            <Link to={`/seats/${segId}`}>Select Seats</Link>
          </div>
        );
      })}

      <h2>Fare</h2>
      <p>Base Fare: {itinerary.baseFareCents / 100} USD</p>
      <p>Taxes: {itinerary.taxesCents / 100} USD</p>
      <p>Total: {itinerary.totalCentsPerAdult / 100} USD</p>
    </div>
  );
}
