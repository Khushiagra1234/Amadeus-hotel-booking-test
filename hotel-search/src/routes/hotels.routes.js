const express = require('express');
const router = express.Router();
const amadeusService = require('../services/amadeus.service');

// GET /hotels/search?cityCode=LON
router.get('/search', async (req, res) => {
  try {
    const { cityCode } = req.query;
    if (!cityCode) return res.status(400).json({ error: 'cityCode is required' });

    const hotels = await amadeusService.searchHotelsByCity(cityCode);
    res.json(hotels);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Hotel search failed' });
  }
});

// GET /hotels/:hotelId
router.get('/:hotelId', async (req, res) => {
  try {
    const hotel = await amadeusService.getHotelDetails(req.params.hotelId);
    console.log('Hotel Details fetched for ID:', req.params.hotelId);

    res.json(hotel);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Get hotel details failed' });
  }
});

// GET /hotels/:hotelId/offers?checkInDate=YYYY-MM-DD&checkOutDate=YYYY-MM-DD&adults=1&roomQuantity=1
router.get('/:hotelId/offers', async (req, res) => {
  try {
    const { checkInDate, checkOutDate, adults = 1, roomQuantity = 1 } = req.query;
    if (!checkInDate || !checkOutDate) return res.status(400).json({ error: 'checkInDate and checkOutDate required' });

    const offers = await amadeusService.getHotelOffers(req.params.hotelId, checkInDate, checkOutDate, adults, roomQuantity);
    res.json(offers);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Get hotel offers failed' });
  }
});

// GET /hotels/offers/:offerId
router.get('/offers/:offerId', async (req, res) => {
  try {
    const { offerId } = req.params;
    if (!offerId) return res.status(400).json({ error: 'offerId is required' });

    const offerDetails = await amadeusService.getOfferById(offerId);
    res.json(offerDetails);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Get offer details failed' });
  }
});
router.post("/hotels/book", async (req, res) => {
  try {
    const booking = await bookHotelOffer(req.body.offer);
    res.status(200).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});



module.exports = router;
