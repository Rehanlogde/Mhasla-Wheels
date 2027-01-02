import { randomInt } from "node:crypto"
import { pool } from "../db.js"
import { sendmail } from "./mailfunctions.js"

export default async function enrollInDiscountSecondBooking(discountid, customerid) {
    try {
        
                var randint  = randomInt(100)
                var discountorderid = discount_id-randint
                console.log(discountorderid)
                var query = "INSERT INTO customer_discounts VALUES($1,$2,$3)"
                
                var result = await pool.query(query, [discountorderid, decodedtoken['id'], discount_id]) 
                
                if (result.rowCount == 1) {
                    query= "SELECT email from customers where id = $1"
                    result = await pool.query(query, [customerid])
                    if (result.rowCount > 0) {
                        query  = "SELECT discount_percent from discounts where discount_id = $1 AND is_active = $2"
                        result = await pool.query(query, [discountid, true])
                        if (result.rowCount > 0) {
                            
                            sendmail("New Discount Unlocked",result.rows[0]['email'], `
                                <p>Thanks for riding with Mhasla Wheels!</p>
                                <p>Heading home, visiting family, or planning a weekend out?
                                Enjoy <strong>${result.rows[0]['discount_percent']}% off your next ride</strong>.</p>
                                <p>Choose your offer under <strong>Available discounts</strong> when you book.</p>
                                <p>See you on your next trip,<br>The Mhasla Wheels team</p>
                            ` )
                        }
                    }
                }
            } catch (error) {
        
    }
}
