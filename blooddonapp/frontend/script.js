const form = document.getElementById('donorForm');

if (form) {

    /* ---------------- LOAD CITIES ---------------- */

    async function loadLocations() {
        try {
            const response = await fetch('http://127.0.0.1:5000/locations');
            const locations = await response.json();
            const select = document.getElementById('location_id');

            select.innerHTML = '<option value="" disabled selected>Select City</option>';

            locations.forEach(loc => {
                const option = document.createElement('option');
                option.value = loc.location_id;
                option.textContent = loc.city;
                select.appendChild(option);
            });
        } catch (error) {
            console.log('Error loading cities:', error);
        }
    }

    loadLocations();

    /* ---------------- DONOR FORM SUBMIT ---------------- */

    form.addEventListener('submit', async (e) => {

        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const age = document.getElementById('age').value.trim();
        const blood_group = document.getElementById('blood_group').value;
        const phone = document.getElementById('phone').value.trim();
        const email = document.getElementById('email').value.trim();
        const location_id = document.getElementById('location_id').value;

        const msg = document.getElementById('message');

        /* ---------------- VALIDATION ---------------- */

        const nameRegex = /^[A-Za-z ]{3,}$/;
        if (!nameRegex.test(name)) {
            showError(msg, '❌ Invalid Name');
            return;
        }

        if (age < 18 || age > 65) {
            showError(msg, '❌ Age must be between 18 and 65');
            return;
        }

        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(phone)) {
            showError(msg, '❌ Phone number must contain exactly 10 digits');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError(msg, '❌ Invalid Email Address');
            return;
        }

        if (location_id === '') {
            showError(msg, '❌ Please select a city');
            return;
        }

        /* ---------------- SEND DATA ---------------- */

        const donorData = {
            name,
            age,
            blood_group,
            phone,
            email,
            location_id
        };

        try {
            const response = await fetch('http://127.0.0.1:5000/addDonor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(donorData)
            });

            const result = await response.text();

            showSuccess(msg, '✅ Donor Registered Successfully! Check your email.');
            alert('✅ Registration successful! Check your email.');

            form.reset();
            loadLocations();

        } catch (error) {
            showError(msg, '❌ Error Connecting To Server');
        }
    });

    /* ---------------- HELPER FUNCTIONS ---------------- */

    function showSuccess(el, text) {
        el.innerText = text;
        el.style.backgroundColor = '#dcfce7';
        el.style.color = '#15803d';
        el.style.padding = '15px';
        el.style.borderRadius = '8px';
        el.style.fontSize = '18px';
        el.style.fontWeight = 'bold';
        el.style.textAlign = 'center';
        el.style.marginTop = '15px';
    }

    function showError(el, text) {
        el.innerText = text;
        el.style.backgroundColor = '#fee2e2';
        el.style.color = '#b91c1c';
        el.style.padding = '15px';
        el.style.borderRadius = '8px';
        el.style.fontSize = '18px';
        el.style.fontWeight = 'bold';
        el.style.textAlign = 'center';
        el.style.marginTop = '15px';
    }
}