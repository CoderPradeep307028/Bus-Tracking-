function info(message, ...args) {
  console.log('[INFO]', message, ...args);
}

function error(message, err) {
  console.error('[ERROR]', message, err || '');
}

module.exports = {
  info,
  error,
};
