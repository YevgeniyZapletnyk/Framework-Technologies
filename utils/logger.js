const config = require('../config');

function log(level, method, path, status, message = '') {
  const time = new Date().toISOString();

  if (config.NODE_ENV === 'production' && status < 400) {
    return;
  }

  console.log(
    `time="${time}" level="${level}" method="${method}" path="${path}" message="${message}" status=${status}`,
  );
}

module.exports = log;
