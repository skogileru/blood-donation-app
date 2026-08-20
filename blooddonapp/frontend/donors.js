window.onload = () => {
    loadDonors();
};

async function loadDonors() {
    try {
        const response = await fetch('http://127.0.0.1:5000/getDonors');
        const donors = await response.json();
        const tbody = document.getElementById('donorBody');
        tbody.innerHTML = '';
        donors.forEach(d => {
            tbody.innerHTML += `<tr>
                <td>${d.donor_id}</td>
                <td>${d.name}</td>
                <td>${d.age}</td>
                <td>${d.blood_group}</td>
                <td>${d.phone}</td>
                <td>${d.city}</td>
            </tr>`;
        });
    } catch (error) {
        console.log('Error loading donors:', error);
    }
}