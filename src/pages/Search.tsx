import React, { useEffect, useState } from "react";
import { getItineraries, getSegments, getAirports } from "../api.ts";
import { Link } from "react-router-dom";

export default function Search() {
  const [itineraries, setItineraries] = useState([]);
  const [segments, setSegments] = useState([]);
  const [airports, setAirports] = useState([]);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [nonStop, setNonStop] = useState(false);
  const [timeFilter, setTimeFilter] = useState("any");
  const [sortBy, setSortBy] = useState("price");

  useEffect(() => {
    const fetchData = async () => {
      getAirports().then(setAirports);
      getItineraries().then(setItineraries);
      getSegments().then(setSegments);
    };
    fetchData();
  }, []);

  const results = itineraries
    .filter((it) => {
      const firstSeg = segments.find(
        (segment) => segment.id === it.segments[0]
      );
      const lastSeg = segments.find(
        (segment) => segment.id === it.segments[it.segments.length - 1]
      );

      if (!firstSeg || !lastSeg) return false;

      if (from && firstSeg.originIata !== from) return false;

      if (to && lastSeg.destinationIata !== to) return false;

      if (date) {
        const departDate = new Date(firstSeg.departUtc)
          .toISOString()
          .split("T")[0];
        if (departDate !== date) return false;
      }

      if (returnDate) {
        const departDate = new Date(firstSeg.departUtc)
          .toISOString()
          .split("T")[0];
        if (returnDate <= departDate) return false;
      }

      if (nonStop && it.segments.length > 1) return false;

      if (timeFilter && timeFilter !== "any") {
        const depHour = new Date(firstSeg.departUtc).getUTCHours();
        if (timeFilter === "morning" && !(depHour >= 5 && depHour < 12))
          return false;
        if (timeFilter === "afternoon" && !(depHour >= 12 && depHour < 18))
          return false;
        if (timeFilter === "evening" && !(depHour >= 18 && depHour < 23))
          return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price")
        return a.totalCentsPerAdult - b.totalCentsPerAdult;
      if (sortBy === "duration") {
        const durA = durationMinutes(a, segments);
        const durB = durationMinutes(b, segments);
        return durA - durB;
      }
      return 0;
    });

  function durationMinutes(itinerary, segments) {
    const firstSeg = segments.find(
      (segment) => segment.id === itinerary.segments[0]
    );
    const lastSeg = segments.find(
      (segment) =>
        segment.id === itinerary.segments[itinerary.segments.length - 1]
    );
    if (!firstSeg || !lastSeg) return 0;
    const dep = new Date(firstSeg.departUtc).getTime();
    const arr = new Date(lastSeg.arriveUtc).getTime();
    return Math.round((arr - dep) / (1000 * 60));
  }
  return (
    <div>
      <h1>Search Flights</h1>
      <form>
        <select value={from} onChange={(e) => setFrom(e.target.value)}>
          <option value="">Select from</option>
          {airports.map((airport) => (
            <option key={airport.iata} value={airport.iata}>
              {airport.city} {airport.iata}
            </option>
          ))}
        </select>
        <select value={to} onChange={(e) => setTo(e.target.value)}>
          <option value="">Select to</option>
          {airports.map((airport) => (
            <option key={airport.iata} value={airport.iata}>
              {airport.city} {airport.iata}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          placeholder="Departure date"
        />
        <input
          type="date"
          value={returnDate}
          onChange={(e) => setReturnDate(e.target.value)}
          placeholder="Return date (optional)"
        />

        <label>
          <input
            type="checkbox"
            checked={nonStop}
            onChange={(e) => setNonStop(e.target.checked)}
          />
          Non-stop only
        </label>
        <select
          value={timeFilter}
          onChange={(e) => setTimeFilter(e.target.value)}
        >
          <option value="any">Any time</option>
          <option value="morning">Morning</option>
          <option value="afternoon">Afternoon</option>
          <option value="evening">Evening</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="price">Price</option>
          <option value="duration">Duration</option>
        </select>
      </form>

      <h2>Results</h2>
      {results.length === 0 && <p>No results found</p>}

      {results.map((itinerary) => {
        const firstSegment = segments.find(
          (segment) => segment.id === itinerary.segments[0]
        );
        const lastSegment = segments.find(
          (segment) =>
            segment.id === itinerary.segments[itinerary.segments.length - 1]
        );
        const duration = durationMinutes(itinerary, segments);
        const departDate = new Date(firstSegment?.departUtc).toLocaleDateString(
          "en-US",
          {
            year: "numeric",
            month: "short",
            day: "numeric",
          }
        );
        const departTime = new Date(firstSegment?.departUtc).toLocaleTimeString(
          "en-US",
          {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }
        );
        const arriveTime = new Date(lastSegment?.arriveUtc).toLocaleTimeString(
          "en-US",
          {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }
        );

        return (
          <div key={itinerary.id}>
            <h3>
              {firstSegment?.originIata} - {lastSegment?.destinationIata}
            </h3>
            <p>
              <strong>Price:</strong> $
              {(itinerary.totalCentsPerAdult / 100).toFixed(2)} USD
            </p>
            <p>
              <strong>Duration:</strong> {Math.floor(duration / 60)}h{" "}
              {duration % 60}m
            </p>
            <p>
              <strong>Date:</strong> {departDate}
            </p>
            <p>
              <strong>Departure:</strong> {departTime} |{" "}
              <strong>Arrival:</strong> {arriveTime}
            </p>
            <p>
              <strong>Segments:</strong> {itinerary.segments.length} (
              {itinerary.segments.length === 1 ? "Non-stop" : "With stops"})
            </p>
            <Link to={`/itinerary/${itinerary.id}`}>View Itinerary</Link>
          </div>
        );
      })}
    </div>
  );
}
