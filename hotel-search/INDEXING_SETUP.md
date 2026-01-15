# OpenSearch Indexing Setup

## Overview
This project includes automatic hotel indexing to OpenSearch with a configurable cron job.

## Features
- **Automatic Indexing**: Cron job runs every 6 hours by default
- **Dual Indices**: Hotels details index + lightweight search index
- **Manual Trigger**: API endpoint to manually trigger indexing
- **Status Monitoring**: Check indexing job status via API
- **Data Transformation**: Intelligently extracts and transforms hotel data
- **Error Handling**: Comprehensive logging and error management

## Cron Job Configuration

### Default Schedule
- **Expression**: `0 */6 * * *`
- **Meaning**: Every 6 hours at 00:00, 06:00, 12:00, 18:00 (UTC)

### Custom Schedule
Set the `INDEXING_CRON_EXPRESSION` environment variable:

```bash
# Every hour
INDEXING_CRON_EXPRESSION="0 * * * *"

# Every 4 hours
INDEXING_CRON_EXPRESSION="0 */4 * * *"

# Daily at 2 AM
INDEXING_CRON_EXPRESSION="0 2 * * *"

# Every day at 3:30 AM
INDEXING_CRON_EXPRESSION="30 3 * * *"

# Every Monday at midnight
INDEXING_CRON_EXPRESSION="0 0 * * 1"

# Every 30 minutes
INDEXING_CRON_EXPRESSION="*/30 * * * *"
```

### Cron Expression Format
```
┌───────────── second (0 - 59) [optional]
│ ┌───────────── minute (0 - 59)
│ │ ┌───────────── hour (0 - 23)
│ │ │ ┌───────────── day of month (1 - 31)
│ │ │ │ ┌───────────── month (0 - 11 or names)
│ │ │ │ │ ┌───────────── day of week (0 - 7 or names)
│ │ │ │ │ │
│ │ │ │ │ │
│ │ │ │ │ │
* * * * * *
```

## API Endpoints

### Check Indexing Status
```bash
GET /admin/indexing/status
```

**Response**:
```json
{
  "success": true,
  "cronJob": {
    "active": true,
    "running": true
  },
  "message": "Indexing cron job is active"
}
```

### Manually Trigger Indexing
```bash
POST /admin/indexing/run
```

**Response**:
```json
{
  "success": true,
  "message": "Indexing started in background"
}
```

## Data Sources
The indexing service automatically loads hotel data from:
- `hotelpricing.json` - Contains comprehensive hotel pricing and details
- `final.json` - Contains hotel information

## Indexed Data Structure

### Hotels Details Index (`hotels_details`)
Complete hotel information including:
- Hotel ID, name, rating, chain information
- Location (coordinates, city, country)
- Amenities and services
- Room types and capacities
- Media (images)
- Popularity score

### Hotels Search Index (`hotels_search`)
Lightweight index for quick searches containing:
- Hotel ID, name, city
- Country code, rating
- Search text (searchable fields)
- Last updated timestamp

## Data Transformation
The indexing service automatically:
1. **Extracts Images**: Finds the largest resolution for each media item
2. **Normalizes Amenities**: Converts amenity codes to readable descriptions
3. **Creates Search Text**: Combines all searchable fields for better search results
4. **Calculates Geolocation**: Extracts latitude/longitude for geo-searches
5. **Handles Nested Data**: Properly structures nested objects and arrays

## Environment Variables

Add to `.env` file:

```env
# OpenSearch connection
OPENSEARCH_URL=http://localhost:9200

# Indexing schedule (cron expression)
INDEXING_CRON_EXPRESSION=0 */6 * * *

# Server port
PORT=3000
```

## Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Ensure OpenSearch is running**:
```bash
# If using Docker
docker run -d -p 9200:9200 -e "discovery.type=single-node" opensearchproject/opensearch:latest
```

3. **Start the server**:
```bash
npm start
# or for development
npm run dev
```

## Logs

The indexing service provides detailed logs:
- ✅ Successful operations
- ❌ Errors and failures
- ℹ️ Information messages
- ⏱️ Timing information
- 📊 Statistics

Example log output:
```
🔄 Starting hotel indexing...
⏰ Started at: 2026-01-15T08:00:00.000Z

📤 Indexing hotels...
✓ Indexed: London Marriott Hotel Park Lane (MCLONPLM)
✓ Indexed: London Hilton Hotel (HTONPLM)

✅ Indexing complete!
   - Successfully indexed: 2
   - Failed: 0
⏰ Completed at: 2026-01-15T08:05:32.123Z
```

## Troubleshooting

### OpenSearch Connection Issues
```
Error: Connection refused
```
- Ensure OpenSearch is running on the configured URL
- Check `OPENSEARCH_URL` in `.env`

### Cron Job Not Running
```
Check server logs for "Cron job started successfully"
```
- Verify `INDEXING_CRON_EXPRESSION` syntax using online cron validators
- Check server console for startup messages

### Index Creation Failures
- Ensure OpenSearch user has proper permissions
- Check disk space availability
- Review OpenSearch logs

## Manual Indexing

To index hotels immediately without waiting for the cron schedule:

```bash
curl -X POST http://localhost:3000/admin/indexing/run
```

## Performance Considerations

- **Index Size**: ~100MB per 1000 hotels
- **Indexing Time**: ~30-60 seconds for large datasets
- **Query Performance**: Optimized with keyword fields for filters
- **Storage**: Dual indices increase storage but improve query speed

## Next Steps

1. Configure cron schedule for your needs
2. Set up monitoring for indexing failures
3. Create backup strategy for indices
4. Test search queries on indexed data
