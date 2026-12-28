import { jwtDecode } from "jwt-decode"
import { pool } from "../db"

export default async function getDiscountsCustomer(req,res) {
    try {
        
        var token = req.get("Authorization")
        var decodedtoken = jwtDecode(token)

        var query = "SELECT * FROM customer_discounts where customer_id = $1"
        var result = await pool.query(query, [decodedtoken['id']])

        if (result.rowCount >0) {
            return res.status(200).json({
                ok : true,
                message : "Got the discount details",
                discountData : result.rows
            })
        }
        else{
            return res.status(404).json({
                ok : false,
                message : "No discounts found !"
            })
        }
    } catch (error) {
        return res.status(500).json({
            ok : false,
            message : "Internal Server Error"
        })
    }
}