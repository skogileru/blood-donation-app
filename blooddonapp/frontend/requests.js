const form = document.getElementById('requestForm');

/* ---------------- FORM SUBMIT ---------------- */

form.addEventListener('submit', async (e) => {

    e.preventDefault();

    const requestData = {

        patient_name:
        document.getElementById('patient_name').value,

        blood_group:
        document.getElementById('blood_group').value,

        phone:
        document.getElementById('phone').value,

        location_id:
        document.getElementById('location_id').value,

        urgency:
        document.getElementById('urgency').value
    };

    try {

        const response =
        await fetch('http://127.0.0.1:5000/addRequest', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(requestData)
        });

        const result =
        await response.text();

        document.getElementById('message').innerText =
        '✅ Request Added Successfully';

        form.reset();

    } catch (error) {

        document.getElementById('message').innerText =
        '❌ Error Connecting To Server';
    }
});

/* ---------------- LOAD REQUESTS ---------------- */

async function loadRequests() {

    const role =
    localStorage.getItem('role');

    // ONLY ADMIN CAN VIEW REQUESTS

    if (role !== 'admin') {

        return;
    }

    try {

        const response =
        await fetch('http://127.0.0.1:5000/getRequests');

        const requests =
        await response.json();

        const tbody =
        document.getElementById('requestBody');

        tbody.innerHTML = '';

        requests.forEach(req => {

            const row =
            document.createElement('tr');

            const status = req.status || 'Pending';

            // SHOW BUTTON IF PENDING, GREEN TICK IF FULFILLED

            const action =
            status === 'Fulfilled'
                ? `<span style="color:green; font-weight:bold; font-size:18px;">✔ Fulfilled</span>`
                : `<button
                        onclick="fulfillRequest(${req.request_id}, '${req.blood_group}')"
                        style="background:#1a73e8; color:white; border:none; padding:8px 16px; border-radius:5px; cursor:pointer; font-weight:bold;">
                        Fulfill
                    </button>`;

            row.innerHTML = `

                <td>${req.request_id}</td>

                <td>${req.patient_name}</td>

                <td>${req.blood_group}</td>

                <td>${req.phone}</td>

                <td>${req.city}</td>

                <td>${req.urgency}</td>

                <td>${status}</td>

                <td>${action}</td>
            `;

            tbody.appendChild(row);
        });

    } catch (error) {

        console.log(error);
    }
}

/* ---------------- FULFILL REQUEST ---------------- */

async function fulfillRequest(request_id, blood_group) {

    const role =
    localStorage.getItem('role');

    // EXTRA SECURITY

    if (role !== 'admin') {

        alert('Only Admin Can Fulfill Requests');

        return;
    }

    // CONFIRMATION BEFORE FULFILLING

    const confirmed =
    confirm(`Are you sure you want to fulfill this request for blood group ${blood_group}?`);

    if (!confirmed) {

        return;
    }

    try {

        const response =
        await fetch('http://127.0.0.1:5000/fulfillRequest', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({

                request_id,
                blood_group
            })
        });

        const result =
        await response.text();

        alert(result);

        loadRequests();

    } catch (error) {

        alert('Error fulfilling request');
    }
}

/* ---------------- PAGE LOAD ---------------- */

window.onload = () => {

    loadRequests();
};