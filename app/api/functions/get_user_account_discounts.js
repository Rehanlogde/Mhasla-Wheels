import { jwtDecode } from "jwt-decode"
import { pool } from "../db.js"

export default async function getUserAccountDiscounts(req,res) {
    try {
        
        var token = req.get("Authorization")

    var decodedtoken = jwtDecode(token)

        var claimedDiscountsQuery = `
SELECT d.percent_of_discount from customer_discounts as cd 
inner join discounts as d
ON cd.customer_id = $1 AND cd.discount_id = d.discount_id AND cd.is_claimed = $2`
        var result1 =await pool.query(claimedDiscountsQuery,[decodedtoken['id'], true])

        var unclaimedDiscountQuery = `
SELECT d.percent_of_discount from customer_discounts as cd 
inner join discounts as d
ON customer_id = $1 AND cd.discount_id = d.discount_id AND cd.is_claimed = $2`
        var result2 = await pool.query(unclaimedDiscountQuery, [decodedtoken['id'], false])

        if (result1.rowCount > 0 || result2.rowCount > 0) {
            console.log(`Got discounts for users : ${result1.rows}`)
            return res.status(200).json(
                {ok : true,
                    claimedDiscounts : result1.rows,
                    unclaimedDiscounts : result2.rows
                })
            }
            else{
                return res.status(404).json({
                    ok  :false,
                    message : "Discounts not found !"
                })
            }
} catch (error) {
        console.log(`Exception occurred : ${error}`)
    }
}