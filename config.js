const dotenv = require('dotenv');

dotenv.config();

function getServerConfig(env = process.env) {
  const PORT = env.PORT || '5000';
  const MONGO_URI = env.MONGO_URI || '';
  const shouldConnectToMongo = Boolean(MONGO_URI);

  return {
    PORT,
    MONGO_URI,
    shouldConnectToMongo,
  };
}

module.exports = {
  getServerConfig,
};
