import { useState } from "react";

export default function HotelSearch() {
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [hotels, setHotels] = useState([]);
  const [hotelDetails, setHotelDetails] = useState({});
  const [offers, setOffers] = useState({});
  const [loading, setLoading] = useState(false);
  const [adults, setAdults] = useState(2);
const [rooms, setRooms] = useState(1);
const [offersLoaded, setOffersLoaded] = useState(false);

  const [selectedHotelId, setSelectedHotelId] = useState(null); // Track selected hotel for details page

  // Search hotels by city
  const searchHotels = async () => {
    if (!city) return alert("Enter city code like LON");
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/hotels/search?cityCode=${city}`);
      const data = await res.json();
      setHotels(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // Fetch full hotel details
  const fetchHotelDetails = async (hotelId) => {
    if (hotelDetails[hotelId]) {
      setSelectedHotelId(hotelId); // Navigate to details page if already fetched
      return;
    }
    try {
      setLoading(true);
      setSelectedHotelId(hotelId); // Show loading immediately
      const res = await fetch(`http://localhost:3000/hotels/${hotelId}`);
      const rawData = await res.json();
      console.log('Raw hotel details response:', rawData); // Log raw response
      
      // Transform the response to handle various formats
      const transformedData = transformHotelData(rawData, hotelId);
      console.log('Transformed hotel data:', transformedData); // Log transformed data
      
      setHotelDetails((prev) => ({ ...prev, [hotelId]: transformedData }));
      setLoading(false);
    } catch (err) {
      console.error('Error fetching hotel details:', err);
      setLoading(false);
      alert('Error loading hotel details: ' + err.message);
    }
  };

  // Helper function to sanitize values - convert {text, lang} objects to strings
  const sanitizeValue = (val) => {
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && val !== null) {
      if (val.text) return val.text; // {text: "...", lang: "en"}
      if (Array.isArray(val)) return val.map(sanitizeValue);
      // For other objects, try to extract text or convert to string
      return Object.values(val).find(v => typeof v === 'string') || '';
    }
    return val || '';
  };

  // Helper function to transform hotel data from any structure
  const transformHotelData = (data, hotelId) => {
    console.log('Transforming hotel data:', data);
    
    // The API returns { data: { basic: {...}, facilities: {...}, descriptions: [...], rooms: [...] } }
    let hotelData = data?.data || data || {};
    let basic = hotelData.basic || hotelData || {};
    
    // ===== EXTRACT DESCRIPTION =====
    let description = '';
    let additionalDescriptions = [];
    
    // First try to get description from media array (HOTEL_LONG_DESCRIPTION)
    if (basic.media && Array.isArray(basic.media)) {
      for (let item of basic.media) {
        if (item.description?.text && item.tags?.includes('HOTEL_LONG_DESCRIPTION')) {
          description = item.description.text;
          break;
        }
      }
      // If no long description found, get any text description
      if (!description) {
        for (let item of basic.media) {
          if (item.description?.text) {
            description = item.description.text;
            break;
          }
        }
      }
      
      // Also collect additional descriptive information from media items
      for (let item of basic.media) {
        if (item.description?.text && 
            item.tags && 
            (item.tags.includes('AMENITY_INFORMATION') || 
             item.tags.includes('OTHER_DESCRIPTION')) &&
            item.description.text !== description) {
          additionalDescriptions.push(item.description.text);
        }
      }
    }
    
    // Combine descriptions
    if (additionalDescriptions.length > 0) {
      description = description + '\n\n' + additionalDescriptions.slice(0, 3).join('\n\n');
    }
    
    // Sanitize description if it's an object with {text, lang}
    if (typeof description === 'object' && description?.text) {
      description = description.text;
    }
    
    // Also check in descriptions array
    if (!description && hotelData.descriptions && Array.isArray(hotelData.descriptions)) {
      for (let desc of hotelData.descriptions) {
        if (desc.text) {
          description = desc.text;
          break;
        }
      }
    }

    // ===== EXTRACT MEDIA/IMAGES =====
    let media = [];
    if (basic.media && Array.isArray(basic.media)) {
      basic.media.forEach(item => {
        // Collect images from mediaScales that have href
        if (item.mediaScales && Array.isArray(item.mediaScales) && item.mediaScales.length > 0) {
          // Get the largest image that has href (find max by dimensions)
          const imagesWithHref = item.mediaScales.filter(m => m.href);
          if (imagesWithHref.length > 0) {
            const largestImage = imagesWithHref.reduce((max, curr) => {
              const currSize = (curr.dimensions?.width || 0) * (curr.dimensions?.height || 0);
              const maxSize = (max.dimensions?.width || 0) * (max.dimensions?.height || 0);
              return currSize > maxSize ? curr : max;
            }, imagesWithHref[0]);
            
            if (largestImage?.href) {
              media.push({
                href: largestImage.href,
                caption: item.caption || 'Hotel Image'
              });
            }
          }
        }
      });
    }

    // ===== EXTRACT AMENITIES =====
    let amenities = [];
    const amenityCodeMap = {
      'TELEVISION': 'Television',
      'AIR_CONDITIONING': 'Air Conditioning',
      'HIGH_SPEED_WIRELESS': 'High Speed Wireless',
      'WIRELESS_CONNECTIVITY_IN_ROOMS': 'Wireless Connectivity In Rooms',
      'ROOM_SERVICE_FULL_MENU': 'Room Service',
      'INDOOR_POOL': 'Indoor Pool',
      'SWIMMING_POOL': 'Swimming Pool',
      'TELEVISION': 'Television',
      'AIR_CONDITIONING': 'Air Conditioning',
      'HIGH_SPEED_WIRELESS': 'High Speed Wireless',
      'WIRELESS_CONNECTIVITY_IN_ROOMS': 'Wireless Connectivity In Rooms',
      'ELEVATOR': 'Elevator',
      'BAR': 'Bar',
      'POOL': 'Pool',
      'SAFE_DEPOSIT_BOX': 'Safe Deposit Box',
      'RESTAURANTS': 'Restaurants',
      'PRIVATE_BATHROOM': 'Private Bathroom',
      'HAIR_DRYER': 'Hair Dryer',
      'MINI_BAR': 'Mini Bar',
      'SOFA_BED': 'Sofa Bed',
      'SAFE': 'Safe',
      'BATHROBE': 'Bathrobe',
      'SLIPPERS': 'Slippers',
      'BUSINESS_CENTER': 'Business Center',
      'FITNESS_CENTER': 'Fitness Center',
      'CONCIERGE': 'Concierge',
      'ROOM_SERVICE': 'Room Service',
      'LAUNDRY_SERVICE': 'Laundry Service',
      'DRY_CLEANING': 'Dry Cleaning',
      'BELLHOP': 'Bellhop',
      'VALET': 'Valet Parking',
      'SELF_PARKING': 'Self Parking',
      'PARKING_AVAILABLE': 'Parking Available',
      'INTERNET_ACCESS': 'Internet Access',
      'NEWSPAPER': 'Newspaper',
      'MARBLE_BATHROOM': 'Marble Bathroom',
      'BATHTUB_OR_SHOWER_COMBINATION': 'Bathtub / Shower',
      'SEPARATE_TUB_AND_SHOWER': 'Separate Tub & Shower',
      'COMPLIMENTARY_NEWSPAPERS': 'Complimentary Newspapers',
      'HOUSEKEEPING': 'Housekeeping',
      'VOICE_MAIL_IN_ROOM': 'Voice Mail',
      'CONNECTING_ROOMS': 'Connecting Rooms',
      'DESK_WITH_ELECTRICAL_OUTLET': 'Desk',
      'MINI_REFRIGERATOR': 'Mini Refrigerator',
      'DUVET': 'Duvet',
      'IRON_AND_IRONING_BOARD': 'Iron & Ironing Board'
    };

    if (hotelData.facilities?.amenities && Array.isArray(hotelData.facilities.amenities)) {
      amenities = hotelData.facilities.amenities.slice(0, 30).map(a => {
        let desc = amenityCodeMap[a.code] || (a.code ? a.code.replace(/_/g, ' ') : '') || 'Amenity';
        // Handle description objects with {text, lang} structure
        if (typeof a.description === 'object' && a.description?.text) {
          desc = a.description.text;
        } else if (typeof a.description === 'string' && a.description.length > 0) {
          desc = a.description;
        }
        return {
          description: desc,
          amenityCode: a.code,
          amenityType: a.amenityType
        };
      }).filter(a => a.description && a.description.length > 0 && !['Onsite', 'Nearby', 'Some Rooms/Suites', 'All Rooms/Suites', 'Some', 'All'].includes(a.description));
    }

    // ===== EXTRACT ROOM TYPES =====
    let roomTypes = [];
    if (hotelData.rooms && Array.isArray(hotelData.rooms)) {
      hotelData.rooms.forEach(room => {
        // Extract room with name and all its details
        if (room.name?.text) {
          let roomAmenities = [];
          if (room.amenities && Array.isArray(room.amenities)) {
            roomAmenities = room.amenities
              .slice(0, 15)
              .map(a => {
                // Handle both object format and string format from API
                const code = typeof a === 'string' ? 
                  (a.match(/code=([A-Z_]+)/)?.[1]) : 
                  a.code;
                return amenityCodeMap[code] || code?.replace(/_/g, ' ') || 'Amenity';
              });
          }
          
          // Extract description from room media if available
          let roomDesc = room.description || '';
          // Sanitize if description is an object with {text, lang}
          if (typeof roomDesc === 'object' && roomDesc?.text) {
            roomDesc = roomDesc.text;
          }
          if (!roomDesc && room.media && Array.isArray(room.media)) {
            for (let mediaItem of room.media) {
              if (typeof mediaItem === 'string') {
                // Try to extract description from string format
                const descMatch = mediaItem.match(/description=([^;]*)/);
                if (descMatch && descMatch[1]) {
                  roomDesc = descMatch[1];
                  break;
                }
              } else if (mediaItem.description?.text) {
                roomDesc = mediaItem.description.text;
                break;
              }
            }
          }
          
          roomTypes.push({
            name: room.name.text,
            description: roomDesc,
            amenities: roomAmenities,
            maxCapacity: room.maxPersonCapacity?.total || 2
          });
        }
        
        // Extract room classification info (like suites, total rooms) 
        if (room.hotelRoomClassification && !room.name?.text) {
          let roomClassLabel = room.hotelRoomClassification.replace(/_/g, ' ');
          if (room.quantity) {
            roomClassLabel += ` (${room.quantity} rooms)`;
          }
          roomTypes.push({
            name: roomClassLabel,
            description: '',
            amenities: [],
            quantity: room.quantity
          });
        }
      });
    }

    // ===== EXTRACT CONTACT DETAILS WITH BETTER FALLBACK =====
    let phone = '', fax = '', email = '';
    if (basic.contact && Array.isArray(basic.contact)) {
      for (let contact of basic.contact) {
        // Handle nested phone object
        if (contact.phone && typeof contact.phone === 'object') {
          const num = contact.phone.number || '';
          const country = contact.phone.countryCallingCode ? `+${contact.phone.countryCallingCode}` : '';
          const area = contact.phone.areaCode ? ` ${contact.phone.areaCode}` : '';
          const formatted = contact.phone.extension ? ` x${contact.phone.extension}` : '';
          
          if (contact.phone.deviceType === 'VOICE' && !phone) {
            phone = `${country}${area} ${num}${formatted}`.trim();
          }
          if (contact.phone.deviceType === 'FAX' && !fax) {
            fax = `${country}${area} ${num}${formatted}`.trim();
          }
        }
        // Handle flat phone properties
        if (!phone && contact.phone && typeof contact.phone === 'string') {
          phone = contact.phone;
        }
        // Handle nested email object
        if (contact.email && contact.email.address && !email) {
          email = contact.email.address;
        }
        // Handle flat email property
        if (!email && contact.email && typeof contact.email === 'string') {
          email = contact.email;
        }
      }
    }
    
    // Fallback: Try extracting from basic properties if available
    if (!phone && basic.phone) phone = typeof basic.phone === 'string' ? basic.phone : basic.phone.number || '';
    if (!email && basic.email) email = typeof basic.email === 'string' ? basic.email : basic.email.address || '';
    if (!fax && basic.fax) fax = typeof basic.fax === 'string' ? basic.fax : basic.fax.number || '';

    // ===== EXTRACT ADDRESS WITH MULTIPLE FALLBACKS =====
    let fullAddress = '';
    // First try from contact's address
    if (basic.contact && Array.isArray(basic.contact) && basic.contact.length > 0) {
      let firstContact = basic.contact[0];
      if (firstContact.address) {
        let addr = firstContact.address;
        let addressParts = [];
        if (addr.lines) addressParts.push(typeof addr.lines === 'string' ? addr.lines : addr.lines.join(', '));
        if (addr.cityName) addressParts.push(addr.cityName);
        if (addr.countyName) addressParts.push(addr.countyName);
        if (addr.postalCode) addressParts.push(addr.postalCode);
        if (addr.countryCode) addressParts.push(addr.countryCode);
        fullAddress = addressParts.join(', ');
      }
    }
    // Fall back to basic.address if available
    if (!fullAddress && basic.address) {
      let addressParts = [];
      if (basic.address.lines && Array.isArray(basic.address.lines)) {
        addressParts.push(...basic.address.lines);
      } else if (typeof basic.address.lines === 'string') {
        addressParts.push(basic.address.lines);
      }
      if (basic.address.cityName) addressParts.push(basic.address.cityName);
      if (basic.address.stateCode) addressParts.push(basic.address.stateCode);
      if (basic.address.postalCode) addressParts.push(basic.address.postalCode);
      if (basic.address.countryCode) addressParts.push(basic.address.countryCode);
      fullAddress = addressParts.join(', ');
    }
    // Final fallback: try hotelData.address
    if (!fullAddress && hotelData.address) {
      let addressParts = [];
      if (hotelData.address.lines && Array.isArray(hotelData.address.lines)) {
        addressParts.push(...hotelData.address.lines);
      } else if (typeof hotelData.address.lines === 'string') {
        addressParts.push(hotelData.address.lines);
      }
      if (hotelData.address.cityName) addressParts.push(hotelData.address.cityName);
      if (hotelData.address.postalCode) addressParts.push(hotelData.address.postalCode);
      if (hotelData.address.countryCode) addressParts.push(hotelData.address.countryCode);
      fullAddress = addressParts.join(', ');
    }

    // ===== EXTRACT POLICIES =====
    let policies = {};
    if (hotelData.policies) {
      // Cancellation Policies
      if (hotelData.policies.cancellationPolicies && Array.isArray(hotelData.policies.cancellationPolicies)) {
        policies.cancellation = hotelData.policies.cancellationPolicies.map(p => ({
          from: sanitizeValue(p.start),
          to: sanitizeValue(p.deadline),
          description: sanitizeValue(p.description),
          percentage: sanitizeValue(p.percentage)
        })).slice(0, 3);
      }

      // Check-in/Check-out Policies (take first entry)
      if (hotelData.policies.checkInOutPolicies && Array.isArray(hotelData.policies.checkInOutPolicies) && hotelData.policies.checkInOutPolicies.length > 0) {
        const cio = hotelData.policies.checkInOutPolicies[0];
        policies.checkInOut = {
          checkInDescription: sanitizeValue(cio.checkIn) || sanitizeValue(cio.checkInDescription) || `From ${sanitizeValue(cio.checkIn)}`,
          checkOutDescription: sanitizeValue(cio.checkOut) || sanitizeValue(cio.checkOutDescription) || `Until ${sanitizeValue(cio.checkOut)}`
        };
      }

      // Guest Policies
      if (hotelData.policies.guestPolicies) {
        // Ensure guestPolicies is an array and deeply sanitize all values
        let guestPolicies = Array.isArray(hotelData.policies.guestPolicies) 
          ? hotelData.policies.guestPolicies 
          : [hotelData.policies.guestPolicies];
        policies.guest = guestPolicies.map(p => {
          const sanitized = {};
          for (let [key, val] of Object.entries(p || {})) {
            sanitized[key] = sanitizeValue(val);
          }
          return sanitized;
        });
      }

      // Payment Policies - normalize into methods and creditCards + deposit flag/info
      if (hotelData.policies.paymentPolicies && Array.isArray(hotelData.policies.paymentPolicies)) {
        const methods = [];
        const creditCards = [];
        let depositPolicy = null;
        hotelData.policies.paymentPolicies.forEach(p => {
          const accepted = p.guarantee?.acceptedPayments;
          if (accepted?.methods && Array.isArray(accepted.methods)) methods.push(...accepted.methods);
          if (accepted?.creditCards && Array.isArray(accepted.creditCards)) creditCards.push(...accepted.creditCards);
          if (p.paymentType === 'DEPOSIT') {
            depositPolicy = p.guarantee?.details || 'Deposit required';
          }
        });
        policies.payment = {
          methods: Array.from(new Set(methods)),
          creditCards: Array.from(new Set(creditCards)),
          depositPolicy
        };
      }

      // Tax Policies
      if (hotelData.policies.taxPolicies && Array.isArray(hotelData.policies.taxPolicies)) {
        policies.tax = hotelData.policies.taxPolicies.map(t => ({
          code: sanitizeValue(t.code),
          amount: sanitizeValue(t.amount),
          percentage: sanitizeValue(t.percentage),
          currency: sanitizeValue(t.currency),
          pricingFrequency: sanitizeValue(t.pricingFrequency),
          included: t.included,
          description: sanitizeValue(t.description)
        }));
      }

      // Meeting Room Info
      if (hotelData.facilities?.meetingRoomInfo) {
        policies.meetingRooms = {
          quantity: hotelData.facilities.meetingRoomInfo.quantity,
          largestRoomSeatOccupancy: hotelData.facilities.meetingRoomInfo.largestRoomSeatOccupancy,
          rooms: hotelData.facilities.meetingRoomInfo.meetingRooms?.slice(0, 5).map(r => ({
            name: sanitizeValue(r.name),
            type: sanitizeValue(r.meetingRoomType),
            capacity: r.seatingCapacity || 0
          })) || []
        };
      }
    }

    return {
      hotelId: sanitizeValue(basic.hotelId || hotelId),
      name: sanitizeValue(basic.name || hotelData?.name || 'Hotel'),
      description: sanitizeValue(description || 'No description available'),
      amenities: amenities,
      media: media,
      roomTypes: roomTypes,
      rating: sanitizeValue(hotelData?.rating || basic.rating),
      numberOfRooms: hotelData?.hotel?.building?.numberOfRooms || basic.numberOfRooms,
      address: sanitizeValue(fullAddress),
      phone: sanitizeValue(phone),
      fax: sanitizeValue(fax),
      email: sanitizeValue(email),
      chainName: sanitizeValue(basic.chainName),
      category: basic.category,
      segment: basic.segment,
      policies: policies,
      location: basic.location,
      restaurants: hotelData.facilities?.restaurantInfo?.restaurants?.map(r => ({
        name: sanitizeValue(r.name) || 'Restaurant',
        cuisineTypes: Array.isArray(r.cuisineTypes) ? r.cuisineTypes : (r.cuisineType ? [r.cuisineType] : []),
        description: r.media?.[0]?.description?.text ? sanitizeValue(r.media[0].description.text) : (r.description ? sanitizeValue(r.description) : ''),
        meals: {
          breakfast: r.hasBreakfast === true || r.breakfast === true,
          lunch: r.hasLunch === true || r.lunch === true,
          dinner: r.hasDinner === true || r.dinner === true,
          brunch: r.hasBrunch === true || r.brunch === true
        }
      })) || [],
      building: {
        builtDate: hotelData.hotel?.building?.builtDate || hotelData.building?.builtDate,
        renovationDate: hotelData.hotel?.building?.renovationDate || hotelData.building?.renovationDate,
        numberOfFloors: hotelData.hotel?.building?.numberOfFloors || hotelData.building?.numberOfFloors,
        numberOfRooms: hotelData.hotel?.building?.numberOfRooms || hotelData.building?.numberOfRooms
      },
      pointsOfInterest: hotelData.pointOfInterest?.slice(0, 15).map(p => ({
        name: sanitizeValue(p.location?.name) || sanitizeValue(p.name) || 'Attraction',
        type: sanitizeValue(p.categoryCode || p.location?.subtype || p.type || 'ATTRACTION'),
        distance: p.locationDistance?.distances?.[0]?.value ? `${p.locationDistance.distances[0].value} ${p.locationDistance.distances[0].unit}` : (p.distance || '')
      })) || []
    };
  };

  // Fetch hotel offers
  const fetchOffers = async (hotelId) => {
    if (!checkIn || !checkOut) {
      alert("Select check-in and check-out dates");
      return;
    }

    try {
      setLoading(true);
      setOffersLoaded(false); // Reset offers loaded state

      const res = await fetch(
        `http://localhost:3000/hotels/${hotelId}/offers` +
        `?checkInDate=${checkIn}` +
        `&checkOutDate=${checkOut}` +
        `&adults=${adults}` +
        `&roomQuantity=${rooms}`
      );

      const data = await res.json();
      console.log("Offers API response:", data);

      // Extract offers with available status from first hotel in response
      const hotelOfferData = data?.data?.[0];
      const offersList = hotelOfferData?.offers || [];
      const available = hotelOfferData?.available; // Extract available status
      
      // Add available status to each offer
      const offersWithAvailability = offersList.map(offer => ({
        ...offer,
        available: available // Add available flag from hotel-level data
      }));
      
      setOffers((prev) => ({
        ...prev,
        [hotelId]: offersWithAvailability
      }));
      setOffersLoaded(true); // Mark as loaded
      setLoading(false);
    } catch (err) {
      console.error('Error fetching offers:', err);
      setOffersLoaded(true);
      setLoading(false);
    }
  };

  // Get current hotel and its details
  const currentHotel = hotels.find((h) => h.hotelId === selectedHotelId);
  const currentHotelDetails = hotelDetails[selectedHotelId];
  const currentOffers = offers[selectedHotelId] || [];

  // Hotel Details Page View
  if (selectedHotelId && !currentHotelDetails && loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow text-center">
          <p className="text-lg text-gray-600">Loading hotel details...</p>
        </div>
      </div>
    );
  }

  if (selectedHotelId && currentHotelDetails) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow p-6">
          {/* Back button */}
          <button
            onClick={() => setSelectedHotelId(null)}
            className="mb-4 bg-gray-600 text-white px-4 py-2 rounded-xl hover:bg-gray-700"
          >
            ← Back to Hotels
          </button>

          {/* Hotel Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">{currentHotel?.name}</h1>
            <p className="text-gray-600">City Code: {currentHotel?.iataCode}</p>
            {currentHotelDetails.hotelId && <p className="text-sm text-gray-500 mt-1">Hotel ID: {currentHotelDetails.hotelId}</p>}
            {currentHotelDetails.chainName && <p className="text-sm text-gray-600">Chain: {currentHotelDetails.chainName}</p>}
            {currentHotelDetails.category && <p className="text-sm text-gray-600">Category: {currentHotelDetails.category}</p>}
          </div>

          {/* Hotel Images */}
          {currentHotelDetails.media?.length > 0 ? (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">Gallery</h2>
              <div className="flex gap-4 overflow-x-auto pb-4">
                {currentHotelDetails.media.map((img, idx) => (
                  <img
                    key={idx}
                    src={img.href}
                    alt={currentHotel?.name}
                    className="w-72 h-48 object-cover rounded-xl flex-shrink-0"
                    onError={(e) => (e.target.style.display = "none")}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="mb-6 bg-gray-100 rounded-xl p-4 text-center text-gray-500">
              No images available
            </div>
          )}

          {/* Contact & Location Details */}
          <div className="mb-6 bg-blue-50 rounded-xl p-4 border border-blue-200">
            <h2 className="text-xl font-semibold mb-3">Contact & Location</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentHotelDetails.address && (
                <div>
                  <p className="text-sm font-medium text-gray-700">📍 Address</p>
                  <p className="text-sm text-gray-600 mt-1">{currentHotelDetails.address}</p>
                </div>
              )}
              {currentHotelDetails.phone && (
                <div>
                  <p className="text-sm font-medium text-gray-700">📞 Phone</p>
                  <p className="text-sm text-gray-600 mt-1">{currentHotelDetails.phone}</p>
                </div>
              )}
              {currentHotelDetails.fax && (
                <div>
                  <p className="text-sm font-medium text-gray-700">📠 Fax</p>
                  <p className="text-sm text-gray-600 mt-1">{currentHotelDetails.fax}</p>
                </div>
              )}
              {currentHotelDetails.email && (
                <div>
                  <p className="text-sm font-medium text-gray-700">📧 Email</p>
                  <p className="text-sm text-gray-600 mt-1">{currentHotelDetails.email}</p>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {currentHotelDetails.description ? (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-2">About</h2>
              <p className="text-gray-700 leading-relaxed">{currentHotelDetails.description}</p>
            </div>
          ) : (
            <div className="mb-6 bg-gray-100 rounded-xl p-4 text-center text-gray-500">
              No description available
            </div>
          )}

          {/* Amenities */}
          {currentHotelDetails.amenities?.length > 0 ? (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">Hotel Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {currentHotelDetails.amenities.map((amenity, idx) => (
                  <div key={idx} className="bg-gradient-to-br from-green-50 to-blue-50 rounded-lg p-3 border border-green-200 hover:shadow-md transition">
                    <p className="text-sm font-medium text-gray-800 flex items-center gap-2">
                      <span className="text-green-600">✓</span>
                      {amenity.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mb-6 bg-gray-100 rounded-xl p-4 text-center text-gray-500">
              No amenities information available
            </div>
          )}

          {/* Room Types */}
          {currentHotelDetails.roomTypes?.length > 0 ? (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">Room Types</h2>
              <div className="space-y-3">
                {currentHotelDetails.roomTypes.map((room, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-lg p-4 border border-gray-300 hover:shadow-md transition">
                    <p className="font-bold text-lg text-gray-900">{room.name}</p>
                    {room.maxCapacity && <p className="text-sm text-gray-600 mt-1">👥 Max Capacity: {room.maxCapacity} guests</p>}
                    {room.description && <p className="text-sm text-gray-700 mt-2 leading-relaxed">{room.description}</p>}
                    {room.amenities && room.amenities.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {room.amenities.map((amenity, aIdx) => (
                          <span key={aIdx} className="inline-block text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full border border-blue-300">
                            ✓ {amenity}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mb-6 bg-gray-100 rounded-xl p-4 text-center text-gray-500">
              No room types information available
            </div>
          )}

          {/* Policies Section */}
          {currentHotelDetails.policies && Object.keys(currentHotelDetails.policies).length > 0 ? (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">Hotel Policies</h2>
              <div className="space-y-3">
                {currentHotelDetails.policies.checkInOut && (
                  <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                    <p className="font-medium text-gray-900">Check-In / Check-Out</p>
                    <div className="text-sm text-gray-700 mt-2 space-y-1">
                      {currentHotelDetails.policies.checkInOut.checkInDescription && (
                        <p>📥 Check-In: {currentHotelDetails.policies.checkInOut.checkInDescription}</p>
                      )}
                      {currentHotelDetails.policies.checkInOut.checkOutDescription && (
                        <p>📤 Check-Out: {currentHotelDetails.policies.checkInOut.checkOutDescription}</p>
                      )}
                    </div>
                  </div>
                )}
                
                {currentHotelDetails.policies.cancellation && Array.isArray(currentHotelDetails.policies.cancellation) && currentHotelDetails.policies.cancellation.length > 0 && (
                  <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                    <p className="font-medium text-gray-900">Cancellation Policy</p>
                    <div className="text-sm text-gray-700 mt-2 space-y-1">
                      {currentHotelDetails.policies.cancellation.map((policy, idx) => (
                        <p key={idx}>
                          {policy.percentage && <span>({policy.percentage}%) </span>}
                          If cancelled {policy.from && <span>from {policy.from} </span>}
                          {policy.to && <span>to {policy.to}</span>}
                          {policy.description && <span> - {policy.description}</span>}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
                
                {currentHotelDetails.policies.guest && Array.isArray(currentHotelDetails.policies.guest) && currentHotelDetails.policies.guest.length > 0 && (
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                    <p className="font-medium text-gray-900">Guest Policy</p>
                    <div className="text-sm text-gray-700 mt-2 space-y-1">
                      {currentHotelDetails.policies.guest.map((gp, idx) => (
                        <div key={idx} className="space-y-1">
                          {gp.childStayFree === true && gp.childStayFreeCutoffAge && (
                            <p>👶 Children under {gp.childStayFreeCutoffAge} stay free</p>
                          )}
                          {gp.minGuestAge !== undefined && gp.minGuestAge !== null && (
                            <p>👤 Minimum Age: {gp.minGuestAge}</p>
                          )}
                          {gp.maxChildrenFreeAge !== undefined && gp.maxChildrenFreeAge !== null && (
                            <p>🎉 Children Free Until: {gp.maxChildrenFreeAge} years</p>
                          )}
                          {gp.childrenPolicy && (
                            <p>👶 Children Policy: {gp.childrenPolicy}</p>
                          )}
                          {gp.petPolicy && (
                            <p>🐾 Pet Policy: {gp.petPolicy}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {currentHotelDetails.policies.payment && (
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <p className="font-medium text-gray-900">Payment Policy</p>
                    <div className="text-sm text-gray-700 mt-2 space-y-1">
                      {currentHotelDetails.policies.payment.methods && currentHotelDetails.policies.payment.methods.length > 0 && (
                        <p>🔁 Accepted Methods: {currentHotelDetails.policies.payment.methods.join(', ')}</p>
                      )}
                      {currentHotelDetails.policies.payment.creditCards && currentHotelDetails.policies.payment.creditCards.length > 0 && (
                        <p>💳 Accepted Cards: {currentHotelDetails.policies.payment.creditCards.join(', ')}</p>
                      )}
                      {currentHotelDetails.policies.payment.depositPolicy && (
                        <p>💰 Deposit: {currentHotelDetails.policies.payment.depositPolicy}</p>
                      )}
                    </div>
                  </div>
                )}

                {currentHotelDetails.policies.tax && Array.isArray(currentHotelDetails.policies.tax) && currentHotelDetails.policies.tax.length > 0 && (
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="font-medium text-gray-900">Tax & Fees Policy</p>
                    <div className="text-sm text-gray-700 mt-2 space-y-2">
                      {currentHotelDetails.policies.tax.map((tax, idx) => (
                        <div key={idx} className="flex justify-between items-start pb-1 border-b border-blue-100 last:border-b-0">
                          <div>
                            <p className="font-semibold">{tax.code?.replace(/_/g, ' ')}</p>
                            {tax.description && <p className="text-xs text-gray-600">{tax.description}</p>}
                            {tax.pricingFrequency && <p className="text-xs text-gray-500">Per: {tax.pricingFrequency.replace(/_/g, ' ')}</p>}
                          </div>
                          <div className="text-right">
                            {tax.percentage && <p className="font-semibold text-blue-700">{tax.percentage}%</p>}
                            {tax.amount && <p className="font-semibold text-blue-700">{tax.currency || ''} {tax.amount}</p>}
                            {tax.included === true && <p className="text-xs text-green-600 font-semibold">✓ Included</p>}
                            {tax.included === false && <p className="text-xs text-red-600 font-semibold">✗ Not Included</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {currentHotelDetails.policies.meetingRooms && (
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                    <p className="font-medium text-gray-900">📞 Meeting & Conference Facilities</p>
                    <div className="text-sm text-gray-700 mt-2 space-y-2">
                      <p>Total Meeting Rooms: <span className="font-semibold">{currentHotelDetails.policies.meetingRooms.quantity}</span></p>
                      {currentHotelDetails.policies.meetingRooms.largestRoomSeatOccupancy && (
                        <p>Max Capacity (Largest Room): <span className="font-semibold">{currentHotelDetails.policies.meetingRooms.largestRoomSeatOccupancy} guests</span></p>
                      )}
                      {currentHotelDetails.policies.meetingRooms.rooms && currentHotelDetails.policies.meetingRooms.rooms.length > 0 && (
                        <div className="mt-3 space-y-2">
                          <p className="font-semibold text-indigo-900">Featured Rooms:</p>
                          {currentHotelDetails.policies.meetingRooms.rooms.map((room, idx) => (
                            <div key={idx} className="bg-white rounded px-2 py-1 text-xs">
                              <p className="font-semibold">{room.name}</p>
                              {room.type && <p className="text-gray-600">{room.type.replace(/_/g, ' ')}</p>}
                              {room.capacity && <p className="text-gray-600">Capacity: {room.capacity}</p>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* Building Information */}
          {currentHotelDetails.building && (currentHotelDetails.building.numberOfFloors || currentHotelDetails.building.builtDate || currentHotelDetails.building.renovationDate) && (
            <div className="mb-6 bg-indigo-50 rounded-xl p-4 border border-indigo-200">
              <h2 className="text-xl font-semibold mb-3">🏗️ Building Information</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {currentHotelDetails.building.builtDate && (
                  <div>
                    <p className="text-sm text-gray-600">Built</p>
                    <p className="font-semibold text-gray-800">{currentHotelDetails.building.builtDate}</p>
                  </div>
                )}
                {currentHotelDetails.building.renovationDate && (
                  <div>
                    <p className="text-sm text-gray-600">Last Renovation</p>
                    <p className="font-semibold text-gray-800">{currentHotelDetails.building.renovationDate}</p>
                  </div>
                )}
                {currentHotelDetails.building.numberOfFloors && (
                  <div>
                    <p className="text-sm text-gray-600">Floors</p>
                    <p className="font-semibold text-gray-800">{currentHotelDetails.building.numberOfFloors}</p>
                  </div>
                )}
                {currentHotelDetails.building.numberOfRooms && (
                  <div>
                    <p className="text-sm text-gray-600">Total Rooms</p>
                    <p className="font-semibold text-gray-800">{currentHotelDetails.building.numberOfRooms}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Restaurants */}
          {currentHotelDetails.restaurants && currentHotelDetails.restaurants.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">🍽️ Dining Options</h2>
              <div className="space-y-3">
                {currentHotelDetails.restaurants.map((restaurant, idx) => (
                  <div key={idx} className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                    <p className="font-bold text-lg text-gray-900">{restaurant.name}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {restaurant.cuisineTypes?.join(', ') || 'Various Cuisine'}
                    </p>
                    {restaurant.description && (
                      <p className="text-sm text-gray-700 mt-2">{restaurant.description}</p>
                    )}
                    {restaurant.meals && (
                      <div className="text-xs text-gray-600 mt-2 flex gap-3 flex-wrap">
                        {restaurant.meals.breakfast && <span className="bg-yellow-100 px-2 py-1 rounded">🌅 Breakfast</span>}
                        {restaurant.meals.lunch && <span className="bg-green-100 px-2 py-1 rounded">🍴 Lunch</span>}
                        {restaurant.meals.dinner && <span className="bg-purple-100 px-2 py-1 rounded">🌙 Dinner</span>}
                        {restaurant.meals.brunch && <span className="bg-blue-100 px-2 py-1 rounded">☕ Brunch</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Points of Interest */}
          {currentHotelDetails.pointsOfInterest && currentHotelDetails.pointsOfInterest.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">🗺️ Nearby Attractions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {currentHotelDetails.pointsOfInterest.map((poi, idx) => (
                  <div key={idx} className="bg-teal-50 rounded-lg p-3 border border-teal-200 hover:shadow-md transition">
                    <p className="font-semibold text-gray-900 text-sm">{poi.name}</p>
                    <p className="text-xs text-gray-600 mt-1">{poi.type?.replace(/_/g, ' ')}</p>
                    {poi.distance && (
                      <p className="text-xs text-teal-700 font-semibold mt-2">📍 {poi.distance}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Debug: Show raw data if nothing renders */}
          {!currentHotelDetails.description && !currentHotelDetails.amenities?.length && !currentHotelDetails.roomTypes?.length && (
            <div className="mb-6 bg-red-100 border-2 border-red-400 rounded-xl p-4">
              <h3 className="font-bold text-red-800">DEBUG: Transformed Data</h3>
              <pre className="text-xs bg-white p-2 rounded mt-2 overflow-auto max-h-60">
                {JSON.stringify(currentHotelDetails, null, 2)}
              </pre>
            </div>
          )}

          {/* View Offers Section */}
          {/* Availability & Pricing */}
<div className="mb-6">
  <h2 className="text-xl font-semibold mb-3">Check Availability & Pricing</h2>

  <div className="bg-gray-50 rounded-xl p-4">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
      
      <div>
        <label className="block text-sm font-medium mb-1">Check-In</label>
        <input
          type="date"
          className="border rounded-lg p-2 w-full"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Check-Out</label>
        <input
          type="date"
          className="border rounded-lg p-2 w-full"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Adults</label>
        <select
          className="border rounded-lg p-2 w-full"
          value={adults}
          onChange={(e) => setAdults(Number(e.target.value))}
        >
          {[1,2,3,4].map(n => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Rooms</label>
        <select
          className="border rounded-lg p-2 w-full"
          value={rooms}
          onChange={(e) => setRooms(Number(e.target.value))}
        >
          {[1,2,3].map(n => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
    </div>

    <button
      onClick={() => fetchOffers(selectedHotelId)}
      className="mt-4 w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
    >
      View Offers
    </button>
  </div>
</div>

          {/* Offers Display */}
          {offersLoaded && (
  currentOffers.length > 0 ? (
    <div>
      <h2 className="text-xl font-semibold mb-3">Available Offers</h2>
      <div className="space-y-4">
        {currentOffers.map((offer) => (
          <div key={offer.id} className="border rounded-xl p-5 bg-gradient-to-br from-green-50 to-emerald-50 hover:shadow-lg transition">
            {/* Availability Banner */}
            {offer.available === false && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded mb-3 text-xs font-semibold text-center">
                ✗ NOT AVAILABLE
              </div>
            )}
            {offer.available === true && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-3 py-2 rounded mb-3 text-xs font-semibold text-center">
                ✓ AVAILABLE
              </div>
            )}
            {/* Header: Price and Rate Code */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-3xl font-bold text-green-700">
                  {offer.price.currency} {parseFloat(offer.price.total).toFixed(2)}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Base: {offer.price.currency} {parseFloat(offer.price.base).toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                {offer.rateCode && (
                  <span className="inline-block bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                    {offer.rateCode}
                  </span>
                )}
                {offer.isLoyaltyRate === "Y" && (
                  <p className="text-xs text-purple-600 font-semibold mt-2">⭐ Loyalty Rate</p>
                )}
              </div>
            </div>

            {/* Stay Dates */}
            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
              <div className="bg-white rounded px-3 py-2">
                <p className="text-xs text-gray-500 font-semibold">CHECK-IN</p>
                <p className="font-semibold">{new Date(offer.checkInDate).toLocaleDateString("en-GB", { month: "short", day: "2-digit" })}</p>
              </div>
              <div className="bg-white rounded px-3 py-2">
                <p className="text-xs text-gray-500 font-semibold">CHECK-OUT</p>
                <p className="font-semibold">{new Date(offer.checkOutDate).toLocaleDateString("en-GB", { month: "short", day: "2-digit" })}</p>
              </div>
            </div>

            {/* Room Details */}
            <div className="bg-white rounded-lg p-3 mb-4">
              <div className="grid grid-cols-3 gap-3 text-sm mb-2">
                <div>
                  <p className="text-xs text-gray-500 font-semibold">ROOM TYPE</p>
                  <p className="font-semibold">{offer.room.typeEstimated?.category || "Standard"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold">BED TYPE</p>
                  <p className="font-semibold">{offer.room.typeEstimated?.bedType || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold">BEDS</p>
                  <p className="font-semibold">{offer.room.typeEstimated?.beds || "N/A"}</p>
                </div>
              </div>
              {offer.room.description?.text && (
                <p className="text-xs text-gray-700 whitespace-pre-wrap">{offer.room.description.text}</p>
              )}
            </div>

            {/* Guests Info */}
            {offer.guests && (
              <div className="bg-blue-50 rounded-lg p-3 mb-4 text-sm">
                <p className="text-xs text-blue-600 font-semibold">👥 GUESTS</p>
                <p className="font-semibold text-blue-800">
                  Adults: {offer.guests.adults}
                  {offer.guests.children && ` • Children: ${offer.guests.children}`}
                </p>
              </div>
            )}

            {/* Price Breakdown by Date */}
            {offer.price.variations?.changes && offer.price.variations.changes.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-600 mb-2">PRICE BY NIGHT</p>
                <div className="space-y-1">
                  {offer.price.variations.changes.map((change, idx) => (
                    <div key={idx} className="flex justify-between text-xs bg-white rounded px-2 py-1">
                      <span className="text-gray-600">{new Date(change.startDate).toLocaleDateString("en-GB", { month: "short", day: "2-digit" })}</span>
                      <span className="font-semibold text-green-700">
                        {offer.price.currency} {parseFloat(change.sellingTotal).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Policies & Refund Status */}
            {offer.policies && (
              <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                {offer.policies.cancellations && offer.policies.cancellations.length > 0 && (
                  <div className="bg-white rounded px-2 py-2">
                    <p className="font-semibold text-gray-700">{offer.policies.cancellations[0].description?.text || "Cancellation Policy"}</p>
                  </div>
                )}
                {offer.policies.refundable && (
                  <div className={`rounded px-2 py-2 font-semibold ${
                    offer.policies.refundable.cancellationRefund === "REFUNDABLE" 
                      ? "bg-green-100 text-green-700" 
                      : "bg-red-100 text-red-700"
                  }`}>
                    {offer.policies.refundable.cancellationRefund === "REFUNDABLE" ? "✓ Refundable" : "✗ Non-Refundable"}
                  </div>
                )}
              </div>
            )}

            {/* Payment Type */}
            {offer.policies?.paymentType && (
              <p className="text-xs text-gray-600 bg-white rounded px-2 py-1">
                💳 Payment Type: <span className="font-semibold capitalize">{offer.policies.paymentType}</span>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  ) : (
    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
      <p>No offers available for selected criteria.</p>
    </div>
  )
)}

          {loading && <p className="text-center text-gray-500 mt-4">Loading offers...</p>}
        </div>
      </div>
    );
  }

  // Main Hotel Search Page
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow p-6">
        <h1 className="text-3xl font-bold mb-6">🏨 Hotel Search</h1>

        {/* Search form */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-1">City Code</label>
            <input
              type="text"
              placeholder="LON, NYC, LAX..."
              className="border rounded-xl p-2 w-full"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Check-In</label>
            <input
              type="date"
              className="border rounded-xl p-2 w-full"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Check-Out</label>
            <input
              type="date"
              className="border rounded-xl p-2 w-full"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={searchHotels}
              disabled={loading}
              className="w-full bg-black text-white rounded-xl px-4 py-2 hover:bg-gray-800 disabled:bg-gray-400 font-semibold"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </div>
        </div>

        {loading && (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading hotels...</p>
          </div>
        )}

        {/* Hotels list */}
        <div className="space-y-6">
          {hotels.length === 0 ? (
            <p className="text-center text-gray-500">Search for hotels to begin</p>
          ) : (
            hotels.map((hotel) => (
              <div key={hotel.hotelId} className="border rounded-2xl p-6 hover:shadow-lg transition">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-semibold">{hotel.name}</h2>
                    <p className="text-gray-600 mb-2">City Code: {hotel.cityCode}</p>
                  </div>
                </div>

                {/* View Details Button */}
                <button
                  onClick={() => fetchHotelDetails(hotel.hotelId)}
                  className="mt-3 bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 font-semibold"
                >
                  View Details
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
