export function registerLocationSocket(io) {
  io.on("connection", (socket) => {
    socket.on("join-pickup", (pickupId) => {
      socket.join(`pickup:${pickupId}`);
    });

    socket.on("driver-location", ({ driverId, pickupId, lat, lng }) => {
      const payload = { driverId, pickupId, lat, lng, timestamp: new Date().toISOString() };
      io.to(pickupId ? `pickup:${pickupId}` : "dispatch").emit("driver-location", payload);
      io.emit(`driver-location:${driverId}`, payload);
    });
  });
}
