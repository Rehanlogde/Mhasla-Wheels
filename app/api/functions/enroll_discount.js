import { randomInt } from "node:crypto"
import { pool } from "../db"

async function enrollInDiscount(req,res) {

    try {
        const {customer_id, discount_id} = req.body

        var randint  = randomInt(100)
        var discountorderid = discount_id*randint
        
        var query = "INSERT INTO customer_discounts VALUES($1,$2,$3)"
        
        var result = await pool.query(query, [discountorderid, customer_id, discount_id])

        if (result.rowCount > 0) {
            return res.statusCode(200).json({
                ok : true,
                message : "Discount Claimed Sucessfully"
            })
        }
        else{
            return res.statusCode(409).json({
                ok : false,
                messsage : "Discount is not claimed, please try again."
            })
        }
    } catch (error) {
        console.log(error)
        return res.statusCode(500).json({
            ok : false,
            message : "Internal Server Error, please try again."
        })
    }
}