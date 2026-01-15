# Frontend Hotel Details - Visual Reference

## Hotel Details Page Layout

### 1. Hotel Header
```
← Back to Hotels

London Marriott Hotel Park Lane
City Code: LON
```

---

## 2. Gallery Section
```
Gallery
[Hotel Image 1] [Hotel Image 2] [Hotel Image 3] [Hotel Image 4]...
(Horizontal scrollable image gallery with largest resolution images)
```

---

## 3. About Section
```
About
Experience unmatched sophistication in Mayfair at London Marriott Hotel Park Lane. 
Perfectly placed in the city centre, our 5-star hotel welcomes you with bespoke luxury 
amenities and close proximity to some of London's most famous attractions. Intuitively 
designed accommodation is infused with boutique-inspired touches and offers plush 
bedding, marble bathrooms and 24-hour room service. Some rooms showcase breathtaking 
views of Hyde Park. Settle in for a meal, Afternoon Tea or evening cocktails at Lanes 
of London, or maintain your health at The Club at Park Lane, our fitness centre 
featuring an indoor pool, steam rooms, massage services and a modern gym...
```

---

## 4. Amenities Section
```
Amenities

┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│    Television       │  │ Air Conditioning    │  │   High Speed        │
│                     │  │                     │  │    Wireless         │
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘

┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│    Elevator         │  │       Bar           │  │      Pool           │
│                     │  │                     │  │                     │
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘

[More amenities in grid...]
```

---

## 5. Room Types Section
```
Room Types

┌──────────────────────────────────────────────────────────────┐
│ Guest Room                                                   │
│ Max Capacity: 4 guests                                       │
│                                                              │
│ [Private Bathroom] [Hair Dryer] [Television] [Safe]         │
│ [Iron Board] [Desk] [Wireless] [Mini Bar]                   │
│ [Sofa Bed] [Bathrobe]                                       │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ SUITES (28 rooms)                                            │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│ TOTAL_ROOMS_AND_SUITES (152 rooms)                           │
│ [Hotel Image] [Hotel Image]                                 │
└──────────────────────────────────────────────────────────────┘
```

---

## 6. Check Available Offers Section
```
Check Available Offers
Select dates to see pricing

┌──────────────┬──────────────┬──────────────┐
│ Check-In     │ Check-Out    │              │
│ [26-01-2026] │ [27-01-2026] │ [View Offers]│
└──────────────┴──────────────┴──────────────┘
```

---

## 7. Available Offers Section (After Clicking View Offers)
```
Available Offers

┌────────────────────────────────────────────────────────────────┐
│ Price              │ Room Category    │ Beds  │ Bedding        │
│ USD 409.02         │ DELUXE_ROOM      │ 1     │ KING           │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│ Price              │ Room Category    │ Beds  │ Bedding        │
│ USD 489.50         │ SUITE_ROOM       │ 2     │ QUEEN          │
└────────────────────────────────────────────────────────────────┘

[More offers...]
```

---

## Data Structure Returned by API

```json
{
  "data": {
    "basic": {
      "hotelId": "MCLONPLM",
      "name": "London Marriott Hotel Park Lane",
      "media": [
        {
          "description": {
            "text": "Experience unmatched sophistication in Mayfair...",
            "lang": "en"
          },
          "tags": ["HOTEL_LONG_DESCRIPTION"]
        },
        {
          "id": "856FCE43...",
          "caption": "Exterior view",
          "mediaScales": [
            {
              "href": "https://d1moe8jtgovopm.cloudfront.net/.../856FCE43...JPEG",
              "dimensions": {
                "height": 1992,
                "width": 2657
              }
            },
            ...
          ]
        }
      ]
    },
    "facilities": {
      "amenities": [
        { "code": "TELEVISION" },
        { "code": "AIR_CONDITIONING" },
        { "code": "HIGH_SPEED_WIRELESS" },
        { "code": "WIRELESS_CONNECTIVITY_IN_ROOMS" },
        { "code": "ELEVATOR" },
        { "code": "BAR" },
        { "code": "POOL" },
        { "code": "SAFE_DEPOSIT_BOX" },
        { "code": "RESTAURANTS" },
        ...
        (Total: 125 amenities)
      ]
    },
    "rooms": [
      {
        "name": { "text": "Guest Room" },
        "maxPersonCapacity": { "total": 4 },
        "amenities": [
          { "code": "PRIVATE_BATHROOM" },
          { "code": "HAIR_DRYER" },
          { "code": "TELEVISION" },
          { "code": "SAFE" },
          { "code": "IRON_AND_IRONING_BOARD" },
          { "code": "LARGE_DESK" },
          { "code": "HIGH_SPEED_WIRELESS" },
          { "code": "MINI_BAR" },
          { "code": "SOFA_BED" },
          { "code": "BATHROBE" },
          ...
        ]
      },
      {
        "hotelRoomClassification": "SUITES",
        "quantity": 28
      },
      {
        "hotelRoomClassification": "TOTAL_ROOMS_AND_SUITES",
        "quantity": 152,
        "media": [...]
      }
    ]
  }
}
```

---

## Transformation Process

```
API Response (Nested Structure)
    ↓
transformHotelData() Function
    ↓
  1. Extract Description
     data.basic.media[0].description.text
     OR any media item with HOTEL_LONG_DESCRIPTION tag
    
  2. Extract Images
     Select largest resolution from mediaScales
    
  3. Extract Amenities
     Map code → name: "TELEVISION" → "Television"
    
  4. Extract Room Types
     - Room.name + Room.amenities
     - Room.hotelRoomClassification + quantity
    
  5. Map max capacity
     room.maxPersonCapacity.total
    ↓
Transformed Data Object
    ↓
React State Update
    ↓
UI Renders All Sections
```

---

## Key Features

✅ **Full Hotel Description** - Complete text with formatting
✅ **Multiple Images** - Gallery with scrollable images
✅ **Readable Amenities** - Codes mapped to user-friendly names
✅ **Room Details** - Room types with:
   - Name
   - Max capacity
   - Amenities as blue badges
   - Room classification with quantity
✅ **Pricing** - Date-based offers with room details
✅ **Responsive Design** - Works on mobile and desktop

---

## Browser Testing URL

**Frontend:** http://localhost:5174

**Steps:**
1. Enter city code: `LON`
2. Click search button
3. Click "View Details" on London Marriott Hotel Park Lane
4. Scroll through all sections
5. Verify description, images, amenities, room types all display
6. Select dates and click "View Offers" to see pricing

---

## Expected Results ✅

After clicking "View Details" on London Marriott Hotel Park Lane:

1. **Gallery** - Shows 8+ hotel exterior/interior images
2. **About** - Full description paragraph visible
3. **Amenities** - Shows:
   - Television
   - Air Conditioning
   - High Speed Wireless
   - Wireless Connectivity In Rooms
   - Elevator
   - Bar
   - Pool
   - (And more...)

4. **Room Types** - Shows:
   - "Guest Room" with Max Capacity: 4 guests
     - Amenities: [Private Bathroom] [Hair Dryer] [Television] [Safe]...
   - "SUITES (28 rooms)"
   - "TOTAL_ROOMS_AND_SUITES (152 rooms)"

5. **Offers** - After date selection:
   - Shows USD 409.02 - USD 489.50+ pricing
   - Room categories: DELUXE_ROOM, SUITE_ROOM
   - Bed information: 1-2 beds, KING/QUEEN bedding

---

## Debugging Tips

If any section shows "No [data] available":

1. **Check browser console** (F12) for errors
2. **Verify API response** - Should have all data
3. **Check transformHotelData logs** - Console shows transformation
4. **Test API directly**:
   ```
   curl http://localhost:3000/hotels/MCLONPLM
   ```
5. Check that backend returns complete data (should be ~103KB response)

---

## Performance Notes

- Amenities: Limited to 20 for UI performance (hotel has 125+)
- Room Amenities: Limited to 10 per room for display
- Images: Only largest resolution selected
- Rooms: All room types shown (guest room, suites, classifications)
