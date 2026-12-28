import { randomInt } from "node:crypto"
import { pool } from "../db.js"
import { jwtDecode } from "jwt-decode"

export default async function enrollInDiscount(req,res) {

    try {
        const token = req.get("Authorization")
        const decodedtoken = jwtDecode(token)

        const  {discount_id} = req.body

        var randint  = randomInt(100)
        var discountorderid = discount_id-randint
        console.log(discountorderid)
        var query = "INSERT INTO customer_discounts VALUES($1,$2,$3)"
        
        var result = await pool.query(query, [discountorderid, decodedtoken['id'], discount_id])

        if (result.rowCount > 0) {
            return res.status(200).json({
                ok : true,
                message : "Discount Claimed Sucessfully"
            })
        }
        else{
            return res.status(409).json({
                ok : false,
                messsage : "Discount is not claimed, please try again."
            })
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            ok : false,
            message : "Internal Server Error, please try again."
        })
    }
}