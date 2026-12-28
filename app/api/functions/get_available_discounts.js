import { pool } from "../db"

async function getDiscounts(req,res) {
    try {
        var query = "SELECT * from discounts where is_active = $1 AND to_pop_up = $2"
        
        var result = await pool.query(query, [true, true])
        if (result.rowCount > 0) {
                return res.statusCode(200).json({
                message : "Found the discount",
                discounts : result.rows
            })
        }
        else{
            return res.statusCode(404).json({
                message : "No discounts found !"
            })
        }
    } catch (error) {
        return res.statusCode(500).json({
            ok : false,
            message : "Internal Server Error"
        })
    }
}