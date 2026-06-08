const fs = require('fs');
['services', 'store', 'hooks', 'contexts', 'components'].forEach(d => {
    try { console.log(d, fs.readdirSync('frontend/' + d)); } catch(e) {}
});
