import { useState } from "react";

export default function HotelSearch() {
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [hotels, setHotels] = useState([]);
  const [offers, setOffers] = useState({});
  const [loading, setLoading] = useState(false);

  const searchHotels = async () => {
    if (!city) return alert("Enter city code like LON");

    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:3000/hotels/search?cityCode=${city}`
      );
      const data = await res.json();
      setHotels(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const fetchOffers = async (hotelId) => {
    try {
      const res = await fetch(
        `http://localhost:3000/hotels/${hotelId}/offers?checkInDate=${checkIn}&checkOutDate=${checkOut}&adults=2&roomQuantity=1`
      );
      const data = await res.json();

      setOffers((prev) => ({
        ...prev,
        [hotelId]: data.data?.[0]?.offers || [],
      }));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Hotel Search</h1>

        {/* Search Form */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <input
            type="text"
            placeholder="City Code (LON)"
            className="border rounded-xl p-2"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <input
            type="date"
            className="border rounded-xl p-2"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
          />
          <input
            type="date"
            className="border rounded-xl p-2"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
          />
          <button
            onClick={searchHotels}
            className="bg-black text-white rounded-xl px-4 py-2"
          >
            Search
          </button>
        </div>

        {loading && <p>Loading hotels...</p>}

        {/* Results */}
        <div className="space-y-4">
          {hotels.map((hotel) => (
            <div
              key={hotel.hotelId}
              className="border rounded-2xl p-4"
            >
              <h2 className="text-lg font-semibold">{hotel.name}</h2>
              <p className="text-sm text-gray-500">{hotel.cityCode}</p>

              <button
                onClick={() => fetchOffers(hotel.hotelId)}
                className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-xl"
              >
                View Offers
              </button>

              {/* Offers */}
              {offers[hotel.hotelId]?.map((offer) => (
                <div
                  key={offer.id}
                  className="mt-3 p-3 border rounded-xl bg-gray-50"
                >
                  <p className="font-semibold">
                    {offer.price.currency} {offer.price.total}
                  </p>
                  <p className="text-sm">
                    Room: {offer.room.typeEstimated?.category}
                  </p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
