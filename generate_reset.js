const fs = require('fs');
const content = fs.readFileSync('main.js', 'utf-8');

// Extract the defaults
const scriptContent = content.split('// Cloud DB Settings')[0];

const executable = scriptContent + `
const state = {
    users: DEFAULT_USERS,
    stores: DEFAULT_STORES,
    orders: DEFAULT_ORDERS,
    reviews: DEFAULT_REVIEWS
};
fetch('https://crudcrud.com/api/a0ea4e9a86244358beae99405bfcd4c3/app_state/6a1ee4ffee62c203e8571ef5', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state)
}).then(() => console.log('RESET SUCCESS')).catch(console.error);
`;

fs.writeFileSync('reset.js', executable);
