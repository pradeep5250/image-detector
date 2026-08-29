// notificationService.js
// simplistic notification mechanism; in production could be email, socket, etc.

module.exports = {
  notifyUser: async (userId, message) => {
    // For now just log to console or save to a "notifications" collection
    console.log(`Notify ${userId}: ${message}`);
    // Could integrate push notifications, email, etc.
  }
};