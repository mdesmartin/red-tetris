const os = require('os');

function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const ips = {};

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (i.e. 127.0.0.1) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        ips[name] = iface.address;
      }
    }
  }

  return ips;
}

const ips = getLocalIPs();

console.log('\n🌐 Network Configuration\n');
console.log('Your local IP addresses:');
for (const [iface, ip] of Object.entries(ips)) {
  console.log(`  ${iface}: ${ip}`);
}

const primaryIP = Object.values(ips)[0] || 'localhost';

console.log('\n📱 To connect from other devices on your network:');
console.log(`   Frontend: http://${primaryIP}:5173`);
console.log(`   Backend:  http://${primaryIP}:3001`);
console.log('\n💡 Make sure both devices are on the same network!\n');

