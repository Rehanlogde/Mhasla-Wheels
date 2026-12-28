import { randomInt } from 'node:crypto';
import { pool } from '../db';
async function createDiscount(req,res) {

    try {
        
        const {createdDate, expDate, expTime, discountRate, isForAllUser } = req.body
            
        var randint = randomInt(100)
        var discountId = discountRate*randint

        var query = "SELECT * from discounts where percent_of_discount = $1 AND to_pop_up = $2"
        var result = await pool.query(query, [discountRate, isForAllUser])

        if (result.rowCount == 0) {
            query = "INSERT INTO discounts(discount_id, percent_of_discount, created_at, expiry_date, is_active, to_pop_up) VALUES ($1,$2,$3,$4,$5)"
            result = await pool.query(query, [discountId,discountRate, createdDate,expDate,true, isForAllUser ])
            if (result.rowCount > 0) {
                console.log("Query executed")
                return res.statusCode(200).json({
                    ok  :true,
                    message : "New discount is created!"
                })
            }
        }
        else{
            return res.statusCode(409).json({
                ok : true,
                message : 'Same discount already exists'
            })
        }
    } catch (error) {
        console.log("Exception : ")
        console.log(error)
        return res.statusCode(500).json({
            ok : false, 
            message : "Internal Server Error"
        })
    }
}