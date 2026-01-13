const os = require('os');

const interfaces = os.networkInterfaces();
console.log("Searching for usable network interfaces...");

Object.keys(interfaces).forEach((ifname) => {
    interfaces[ifname].forEach((iface) => {
        // Skip over internal (i.e. 127.0.0.1) and non-ipv4 addresses
        if ('IPv4' !== iface.family || iface.internal) {
            return;
        }

        console.log(`Interface: ${ifname}`);
        console.log(`  Address: ${iface.address}`);
    });
});
