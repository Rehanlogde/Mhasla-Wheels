import { pool } from "../db.js"
import enrollInDiscountSecondBooking from "./enroll_user_in_second_booking_discount.js"

export default async function getBookingDetailForSecondBookingDiscount(customerid) {
    try {
        var dbquery = `
        
SELECT customer_id, count(id) as total_bookings from bookings where  customer_id = $1
group by(customer_id)
having count(id) = 1;

`
        var result = await pool.query(dbquery, [customerid])

        if (result.rowCount == 1 ) {
            enrollInDiscountSecondBooking(1000, customerid)
        }
    } catch (error) {
        
    }
}