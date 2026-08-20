const form = document.getElementById('inventoryForm');

window.onload = () => {
    loadInventory();
};

// Auto refresh every 5 seconds
setInterval(() => {
    loadInventory();
}, 5000);

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        blood_group: document.getElementById('blood_group').value,
        units_available: document.getElementById('units_available').value
    };

    try {
        const response = await fetch('http://127.0.0.1:5000/updateInventory', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.text();
        document.getElementById('message').innerText = result;
        form.reset();
        loadInventory();
    } catch (error) {
        document.getElementById('message').innerText = 'Error connecting to server';
    }
});

async function loadInventory() {
    try {
        const response = await fetch('http://127.0.0.1:5000/getInventory');
        const inventory = await response.json();
        const tbody = document.getElementById('inventoryBody');
        tbody.innerHTML = '';
        inventory.forEach(item => {
            const status = item.units_available === 0
                ? '<span style="color:red;font-weight:bold;">Empty</span>'
                : item.units_available < 5
                ? '<span style="color:orange;font-weight:bold;">Low Stock</span>'
                : '<span style="color:green;font-weight:bold;">Available</span>';
            const date = new Date(item.last_updated).toLocaleString();
            tbody.innerHTML += `<tr>
                <td>${item.blood_group}</td>
                <td>${item.units_available}</td>
                <td>${status}</td>
                <td>${date}</td>
            </tr>`;
        });
    } catch (error) {
        console.log('Error loading inventory:', error);
    }
}