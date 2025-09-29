export async function getAirports() {
  const res = await fetch("/data/airports.json");
  return res.json();
}

export async function getItineraries() {
  const res = await fetch("/data/itineraries.json");
  return res.json();
}

export async function getSegments() {
  const res = await fetch("/data/segments.json");
  return res.json();
}

export async function getSeats(segmentId: string) {
  const res = await fetch(`/data/seats/${segmentId}.json`);
  return res.json();
}

export async function getBookings() {
  const res = await fetch(`/data/bookings.json`);
  return res.json();
}
