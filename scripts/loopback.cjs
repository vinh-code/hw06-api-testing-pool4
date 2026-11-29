const net = require('node:net');
const listen = net.Server.prototype.listen;
net.Server.prototype.listen = function (port, ...options) {
  if (typeof port === 'number' && (options.length === 0 || typeof options[0] === 'function')) {
    return listen.call(this, port, '127.0.0.1', ...options);
  }
  return listen.call(this, port, ...options);
};
