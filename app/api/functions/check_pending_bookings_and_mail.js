import { pool } from "../db.js";
import { sendmailtoadmin, sendmailtosuperuser } from "./mailfunctions.js";

function escapeHtml(value) {
    return String(value ?? "-")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
}

export default async function checkPendingBookings() {

    try {

        const query = `SELECT id, name, pickup_location, depart_date::text AS depart_date,
                              depart_time::text AS depart_time, drop_location
                       FROM bookings WHERE status = $1`;

        const result = await pool.query(query, ["pending"]);

        if (result.rowCount > 0) {

            for (let index = 0; index < result.rowCount; index++) {

                const entity = result.rows[index];
                const message = `
                    <p>Pending bookings review.</p>
                    <table border="1" cellpadding="8" cellspacing="0">
                        <tr><th scope="row">Booking ID</th><td>${escapeHtml(entity.id)}</td></tr>
                        <tr><th scope="row">Name</th><td>${escapeHtml(entity.name)}</td></tr>
                        <tr><th scope="row">Pickup Location</th><td>${escapeHtml(entity.pickup_location)}</td></tr>
                        <tr><th scope="row">Departure Date</th><td>${escapeHtml(entity.depart_date)}</td></tr>
                        <tr><th scope="row">Departure Time</th><td>${escapeHtml(entity.depart_time)}</td></tr>
                        <tr><th scope="row">Drop Location</th><td>${escapeHtml(entity.drop_location)}</td></tr>
                    </table>
                `;

                await sendmailtoadmin("Pending Booking Details", message)
                    await sendmailtosuperuser("Pending Booking Details", message)
                
            }

        }
        else {
            return
        }
    } catch (error) {
        console.error("Could not email pending booking details", error);
    }
}
