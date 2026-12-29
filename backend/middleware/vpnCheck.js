const axios = require('axios');

const blockVPNAndProxy = async (req, res, next) => {
  try {
    // 1. Extract the client's public IP address
    let clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    
    // Format normalization (strips IPv6 wrapper from IPv4 mappings)
    if (clientIp && clientIp.includes('::ffff:')) {
      clientIp = clientIp.split('::ffff:')[1];
    }
    
    //  LOCALHOST TESTING BYPASS
    // When coding on localhost, your IP will be 127.0.0.1 or ::1. 
    // ProxyCheck cannot evaluate internal network addresses, so we bypass to let you test freely.
    if (!clientIp || clientIp === '127.0.0.1' || clientIp === '::1') {
      console.log('🛡️ Localhost connection detected. Bypassing proxy validation.');
      return next();
    }

    // 2. Query the ProxyCheck.io V2 API
    // Ensure you add PROXY_CHECK_KEY to your .env file
    const apiKey = process.env.PROXY_CHECK_KEY || ''; 
    const url = `https://proxycheck.io/v2/${clientIp}?key=${apiKey}&vpn=1`;

    const response = await axios.get(url);
    
    // Check if the overall API status returned cleanly
    if (response.data && response.data.status === 'ok') {
      const ipData = response.data[clientIp];

      // 3. Evaluation Block: Check if flagged as a Proxy or VPN
      if (ipData && ipData.proxy === 'yes') {
        console.warn(` Listing Rejected: IP ${clientIp} flagged as an active ${ipData.type || 'Proxy/VPN'}.`);
        
        return res.status(403).json({
          message: 'Marketplace Protection Error: Publishing items while connected to an anonymous network proxy or VPN is restricted to keep Proxitrade local and trusted. Please disable your VPN and try again.'
        });
      }
    }

    // Connection is clear. Move forward to your itemController!
    next();
  } catch (error) {
    console.error(' VPN/Proxy validation engine error:', error.message);
    // FAIL-SAFE RULE: If ProxyCheck goes down or your daily limit is hit, 
    // we use next() so your marketplace doesn't crash for real buyers.
    next();
  }
};

module.exports = { blockVPNAndProxy };