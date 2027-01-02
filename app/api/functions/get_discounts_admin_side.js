import { pool } from "../db.js"

export default async function getDiscountsForAdmins(req,res) {
    try {
        
        var query = "SELECT * from discounts"

        var result = await pool.query(query)

        if (result.rowCount > 0) {
            return res.status(200).json(
             
             {   ok : true,
                message : "Got the discounts data",
                discountData : result.rows
                }    )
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