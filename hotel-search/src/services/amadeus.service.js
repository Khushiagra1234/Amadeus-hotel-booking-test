const axios = require('axios');

let accessToken = null;
let tokenExpiry = null;

async function getAccessToken() {
  // If token exists and not expired, return it
  if (accessToken && tokenExpiry > Date.now()) return accessToken;

  // Request new token
  const resp = await axios.post(
    'https://test.travel.api.amadeus.com/v1/security/oauth2/token',
    new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: process.env.AMADEUS_CLIENT_ID,
      client_secret: process.env.AMADEUS_CLIENT_SECRET,
    }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  accessToken = resp.data.access_token;
  tokenExpiry = Date.now() + resp.data.expires_in * 1000 - 60000; // refresh 1 min early
  console.log('✅ New access token obtained');
  return accessToken;
}


// Search hotels by city code
async function searchHotelsByCity(cityCode) {
  const token = await getAccessToken();
  const resp = await axios.get(
    `https://test.travel.api.amadeus.com/v1/reference-data/locations/hotels/by-city?cityCode=${cityCode}`,
    { headers: { Authorization: `Bearer ${token}` } },
    console.log('Access Token for searchHotelsByCity:', token)
  );
  return resp.data.data; // array of hotels
}

// Get full hotel details (dynamic hotelId)
async function getHotelDetails(hotelId) {
  const token = await getAccessToken();


  const resp = await axios.get(
    `https://test.travel.api.amadeus.com/v3/reference-data/locations/by-hotel?hotelID=${hotelId}&view=FULL`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  return resp.data;
}



// Get hotel offers (availability & pricing)
async function getHotelOffers(hotelId, checkInDate, checkOutDate, adults = 1, roomQuantity = 1) {
  const token = await getAccessToken();
  const resp = await axios.get(
    `https://test.travel.api.amadeus.com/v3/shopping/hotel-offers?hotelIds=${hotelId}&checkInDate=${checkInDate}&checkOutDate=${checkOutDate}&adults=${adults}&roomQuantity=${roomQuantity}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return resp.data; // offers array
}


// Get pricing/details for a specific offer ID
async function getOfferById(offerId) {
  const token = await getAccessToken();
  try {
    const resp = await axios.get(
      `https://test.travel.api.amadeus.com/v3/shopping/hotel-offers/${offerId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return resp.data;
  } catch (err) {
    console.error('Amadeus getOfferById error:', err.response?.data || err.message);
    throw new Error('Get offer details failed');
  }
}
async function bookHotelOffer(offer) {
  const token = await getAccessToken();

  const resp = await axios.post(
    'https://test.travel.api.amadeus.com/v2/booking/hotel-orders',
    {
      data: {
        type: "hotel-order",
        hotelOffer: offer
      }
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    }
  );

  return resp.data;
}

module.exports = { 
  searchHotelsByCity, 
  getHotelDetails, 
  getHotelOffers,
  getOfferById,
  bookHotelOffer   // <-- export new function
};
