const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

/* ---------------- MYSQL CONNECTION ---------------- */

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'blood_donation'
});

db.connect((err) => {

    if (err) {

        console.log('Database connection failed');
        console.log(err);

    } else {

        console.log('Connected to MySQL Database');
    }
});

/* ---------------- EMAIL SETUP ---------------- */

const transporter = nodemailer.createTransport({

    service: 'gmail',

    auth: {

        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

/* ---------------- TEST ROUTE ---------------- */

app.get('/', (req, res) => {

    res.send('Blood Donation Backend Running');
});

/* ---------------- GET ALL LOCATIONS ---------------- */

app.get('/locations', (req, res) => {

    db.query('SELECT * FROM locations', (err, results) => {

        if (err) {

            return res.status(500).json({
                error: err.message
            });
        }

        res.json(results);
    });
});

/* ---------------- ADD DONOR ---------------- */

app.post('/addDonor', (req, res) => {

    console.log("Request received:", req.body);

    const {
        name,
        age,
        blood_group,
        phone,
        email,
        location_id
    } = req.body;

    const sql = `
        INSERT INTO donors
        (name, age, blood_group, phone, email, location_id)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, age, blood_group, phone, email, location_id],

        (err, result) => {

            if (err) {

                console.log("SQL Error:", err);

                return res.status(500).send('Error adding donor');
            }

            console.log("Donor added:", result);

            const mailOptions = {

                from: 'shravyakogileru@gmail.com',

                to: email,

                subject: 'Blood Donor Registration Successful',

                html: `
                    <h2>Registration Successful</h2>

                    <p>Dear <b>${name}</b>,</p>

                    <p>
                        Thank you for registering as a blood donor.
                    </p>

                    <table border="1" cellpadding="8" style="border-collapse:collapse;">

                        <tr>
                            <td><b>Name</b></td>
                            <td>${name}</td>
                        </tr>

                        <tr>
                            <td><b>Blood Group</b></td>
                            <td>${blood_group}</td>
                        </tr>

                        <tr>
                            <td><b>Phone</b></td>
                            <td>${phone}</td>
                        </tr>

                    </table>

                    <br>

                    <p>
                        Your contribution can help save lives.
                    </p>

                    <p>
                        Thank you for being a donor!
                    </p>
                `
            };

            transporter.sendMail(mailOptions, (error, info) => {

                if (error) {

                    console.log('EMAIL ERROR:', error);

                } else {

                    console.log('EMAIL SENT:', info.response);
                }
            });

            res.send('Donor added successfully and email sent');
        }
    );
});

/* ---------------- ADD BLOOD REQUEST + SEND EMAILS ---------------- */

app.post('/addRequest', (req, res) => {

    const {
        patient_name,
        blood_group,
        phone,
        urgency,
        location_id
    } = req.body;

    if (!/^[0-9]{10}$/.test(phone)) {

        return res.status(400).send(
            'Phone number must contain exactly 10 digits'
        );
    }

    if (!patient_name || patient_name.trim().length < 3) {

        return res.status(400).send('Invalid patient name');
    }

    if (!location_id) {

        return res.status(400).send('Please select a city');
    }

    const sql = `
        INSERT INTO blood_requests
        (patient_name, blood_group, phone, urgency, location_id)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [patient_name, blood_group, phone, urgency, location_id],

        (err, result) => {

            if (err) {

                console.log(err);

                return res.send('Error: ' + err.message);
            }

            const findDonors = `
                SELECT donors.email, donors.name, locations.city

                FROM donors

                JOIN locations
                ON donors.location_id = locations.location_id

                WHERE donors.blood_group = ?
                AND donors.location_id = ?

                AND donors.email IS NOT NULL
                AND donors.email != ''
            `;

            db.query(
                findDonors,
                [blood_group, location_id],

                (err, donors) => {

                    if (err) {

                        console.log('Error finding donors:', err);

                        return res.send(
                            'Blood request submitted successfully!'
                        );
                    }

                    if (donors.length === 0) {

                        console.log(
                            'No matching donors found in that city'
                        );

                        return res.send(
                            'Blood request submitted successfully!'
                        );
                    }

                    donors.forEach(donor => {

                        const mailOptions = {

                            from: 'shravyakogileru@gmail.com',

                            to: donor.email,

                            subject:
                                `Urgent Blood Request - ${blood_group} needed in ${donor.city}`,

                            html: `
                                <h2>Blood Donation Needed!</h2>

                                <p>
                                    Dear <b>${donor.name}</b>,
                                </p>

                                <p>
                                    A patient in your city
                                    <b>${donor.city}</b>
                                    urgently needs
                                    <b>${blood_group}</b> blood.
                                </p>

                                <table border="1" cellpadding="8" style="border-collapse:collapse;">

                                    <tr>
                                        <td><b>Patient Name</b></td>
                                        <td>${patient_name}</td>
                                    </tr>

                                    <tr>
                                        <td><b>Blood Group</b></td>
                                        <td>${blood_group}</td>
                                    </tr>

                                    <tr>
                                        <td><b>Phone</b></td>
                                        <td>${phone}</td>
                                    </tr>

                                    <tr>
                                        <td><b>Urgency</b></td>
                                        <td>${urgency}</td>
                                    </tr>

                                    <tr>
                                        <td><b>City</b></td>
                                        <td>${donor.city}</td>
                                    </tr>

                                </table>

                                <br>

                                <p>
                                    Please contact the patient
                                    as soon as possible.
                                </p>
                            `
                        };

                        transporter.sendMail(
                            mailOptions,

                            (error, info) => {

                                if (error) {

                                    console.log(
                                        'Email error for',
                                        donor.email,
                                        ':',
                                        error
                                    );

                                } else {

                                    console.log(
                                        'Email sent to',
                                        donor.email,
                                        ':',
                                        info.response
                                    );
                                }
                            }
                        );
                    });

                    res.send(
                        'Blood request submitted successfully!'
                    );
                }
            );
        }
    );
});

/* ---------------- GET ALL DONORS ---------------- */

app.get('/getDonors', (req, res) => {

    const sql = `
        SELECT donors.*, locations.city

        FROM donors

        JOIN locations
        ON donors.location_id = locations.location_id
    `;

    db.query(sql, (err, results) => {

        if (err) {

            return res.send('Error: ' + err.message);
        }

        res.json(results);
    });
});

/* ---------------- GET ALL REQUESTS ---------------- */

app.get('/getRequests', (req, res) => {

    const sql = `
        SELECT blood_requests.*, locations.city

        FROM blood_requests

        JOIN locations
        ON blood_requests.location_id = locations.location_id
    `;

    db.query(sql, (err, results) => {

        if (err) {

            return res.send('Error: ' + err.message);
        }

        res.json(results);
    });
});

/* ---------------- GET INVENTORY ---------------- */

app.get('/getInventory', (req, res) => {

    db.query(
        'SELECT * FROM blood_inventory',

        (err, results) => {

            if (err) {

                return res.send('Error: ' + err.message);
            }

            res.json(results);
        }
    );
});

/* ---------------- UPDATE INVENTORY ---------------- */

app.post('/updateInventory', (req, res) => {

    const {
        blood_group,
        units_available
    } = req.body;

    const sql = `
        UPDATE blood_inventory
        SET units_available = units_available + ?
        WHERE blood_group = ?
    `;

    db.query(
        sql,
        [units_available, blood_group],

        (err, result) => {

            if (err) {

                return res.send('Error: ' + err.message);
            }

            res.send('Inventory updated successfully!');
        }
    );
});

/* ---------------- FULFILL REQUEST + LOG DONATION ---------------- */

app.post('/fulfillRequest', (req, res) => {

    const {
        request_id,
        blood_group
    } = req.body;

    const checkSql = `
        SELECT units_available
        FROM blood_inventory
        WHERE blood_group = ?
    `;

    db.query(
        checkSql,
        [blood_group],

        (err, results) => {

            if (err) {

                return res.send('Error: ' + err.message);
            }

            if (
                results.length === 0 ||
                results[0].units_available <= 0
            ) {

                return res.send(
                    'Not enough stock in inventory!'
                );
            }

            const updateInventory = `
                UPDATE blood_inventory
                SET units_available = units_available - 1
                WHERE blood_group = ?
            `;

            db.query(
                updateInventory,
                [blood_group],

                (err) => {

                    if (err) {

                        return res.send(
                            'Error updating inventory: ' +
                            err.message
                        );
                    }

                    const updateRequest = `
                        UPDATE blood_requests
                        SET status = "Fulfilled"
                        WHERE request_id = ?
                    `;

                    db.query(
                        updateRequest,
                        [request_id],

                        (err) => {

                            if (err) {

                                return res.send(
                                    'Error updating request: ' +
                                    err.message
                                );
                            }

                            const findDonor = `
                                SELECT donor_id
                                FROM donors
                                WHERE UPPER(blood_group) = UPPER(?)
                                LIMIT 1
                            `;

                            db.query(
                                findDonor,
                                [blood_group],

                                (err, donors) => {

                                    const donor_id =
                                        donors &&
                                        donors.length > 0
                                        ? donors[0].donor_id
                                        : null;

                                    const logDonation = `
                                        INSERT INTO donations
                                        (donor_id, request_id)
                                        VALUES (?, ?)
                                    `;

                                    db.query(
                                        logDonation,
                                        [donor_id, request_id],

                                        (err) => {

                                            if (err) {

                                                console.log(
                                                    'Donation log error:',
                                                    err
                                                );
                                            }

                                            res.send(
                                                'Request fulfilled and inventory updated!'
                                            );
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        }
    );
});

/* ---------------- GET ALL DONATIONS ---------------- */

app.get('/getDonations', (req, res) => {

    const sql = `
        SELECT 
            donations.donation_id,
            donors.name AS donor_name,
            blood_requests.blood_group,
            blood_requests.patient_name,
            locations.city,
            donations.donation_date

        FROM donations

        LEFT JOIN donors
        ON donations.donor_id = donors.donor_id

        LEFT JOIN blood_requests
        ON donations.request_id = blood_requests.request_id

        LEFT JOIN locations
        ON blood_requests.location_id = locations.location_id
    `;

    db.query(sql, (err, results) => {

        if (err) {

            console.log('Donation Fetch Error:', err);

            return res.status(500).send(
                'Error: ' + err.message
            );
        }

        res.json(results);
    });
});

/* ---------------- AUTHENTICATE DONATION (HOSPITAL) ---------------- */

app.post('/authenticateDonation', (req, res) => {

    const {
        donor_id,
        donor_name,
        blood_group,
        units_donated,
        hospital_name,
        authenticated_by
    } = req.body;

    /* STEP 1 - SAVE THE AUTHENTICATED DONATION */

    const insertSql = `
        INSERT INTO authenticated_donations
        (donor_id, donor_name, blood_group, units_donated, hospital_name, authenticated_by, status)
        VALUES (?, ?, ?, ?, ?, ?, 'Authenticated')
    `;

    db.query(
        insertSql,
        [donor_id, donor_name, blood_group, units_donated, hospital_name, authenticated_by],

        (err, result) => {

            if (err) {

                console.log(err);

                return res.send('Error saving donation');
            }

            /* STEP 2 - AUTOMATICALLY UPDATE INVENTORY */

            const updateInventory = `
                UPDATE blood_inventory
                SET units_available = units_available + ?
                WHERE blood_group = ?
            `;

            db.query(
                updateInventory,
                [units_donated, blood_group],

                (err) => {

                    if (err) {

                        console.log(err);

                        return res.send('Error updating inventory');
                    }

                    res.send('Donation authenticated and inventory updated!');
                }
            );
        }
    );
});

/* ---------------- GET ALL AUTHENTICATED DONATIONS ---------------- */

app.get('/getAuthDonations', (req, res) => {

    const sql = `
        SELECT *
        FROM authenticated_donations
        ORDER BY donation_date DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {

            console.log(err);

            return res.send('Error fetching donations');
        }

        res.json(results);
    });
});

/* ---------------- START SERVER ---------------- */

app.listen(5000, () => {

    console.log('Server running on port 5000');
});