const { Client } = require('@opensearch-project/opensearch');

const client = new Client({
  node: process.env.OPENSEARCH_URL || 'http://localhost:9200',
  auth: {
    username: process.env.OPENSEARCH_USERNAME || '', // optional
    password: process.env.OPENSEARCH_PASSWORD || '', // optional
  },
});

client.ping()
  .then(() => console.log('✅ OpenSearch cluster is up!'))
  .catch(err => console.error('❌ OpenSearch cluster down!', err));

module.exports = client;
