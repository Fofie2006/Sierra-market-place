console.log('Checking Sierra Leone Marketplace Backend Setup...'); 
const fs = require('fs'); 
const path = require('path'); 
 
console.log('\n?? Current directory contents:'); 
fs.readdir('.', (err, files) => { 
    if (err) { 
        console.error('Error reading directory:', err); 
        return; 
    } 
    files.forEach(file => { 
        console.log(`   - ${file}`); 
    }); 
}); 
