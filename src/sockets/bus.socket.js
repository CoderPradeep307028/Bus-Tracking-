function attachBusSocket(io) {
  io.on('connection', (socket) => {
    socket.on('subscribeBus', (busId) => {
      if (typeof busId === 'string') {
        socket.join(`bus-${busId}`);
        socket.emit('subscribed', { busId });
      }
    });

    socket.on('unsubscribeBus', (busId) => {
      if (typeof busId === 'string') {
        socket.leave(`bus-${busId}`);
        socket.emit('unsubscribed', { busId });
      }
    });
  });
}

module.exports = {
  attachBusSocket,
};
