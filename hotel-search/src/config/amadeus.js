const axios = require('axios');

let token;
let expiry = 0;

async function getToken() {
  if (token && Date.now() < expiry) return token;

  const body =
    `grant_type=client_credentials` +
    `&client_id=${process.env.AMADEUS_CLIENT_ID}` +
    `&client_secret=${process.env.AMADEUS_CLIENT_SECRET}`;

  const response = await axios.post(
    'https://test.travel.api.amadeus.com/v1/security/oauth2/token',
    body,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );

  token = response.data.access_token;
  expiry = Date.now() + (response.data.expires_in - 60) * 1000;

  return token;
}

const amadeus = axios.create({
  baseURL: 'https://test.travel.api.amadeus.com'
});

amadeus.interceptors.request.use(async (config) => {
  const accessToken = await getToken();
  config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

module.exports = amadeus;
