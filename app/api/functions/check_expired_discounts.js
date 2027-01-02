import { pool } from "../db.js"

export default async function getExpiredDiscounts() {
    try {
        var date  = new Date()
        var query = `SELECT discount_id FROM discounts where (expiry_date + expiry_time) <= (NOW() AT TIME ZONE 'Asia/Kolkata') AND is_active = TRUE ;`
        var result = await pool.query(query)
        console.log(result.rowCount)
        if (result.rowCount > 0) {
            for (let index = 0; index < result.rows.length; index++) {
                const entity = result.rows[index];
                console.log(`discountid : ${entity['discount_id']}`)
                var discountid = entity['discount_id']

                query = "UPDATE discounts set is_active = false where discount_id = $1"
                await pool.query(query, [discountid])
           
            }

            console.log("Deletion of discounts success")
        }
    } catch (error) {
        console.log(`Exception occurred ! ${error}`)
    }
}