import { randomInt } from 'node:crypto';
import { pool } from '../db.js';
import userAnnoucement from './annouce_user_about_discount.js';
import { sendmailtoadmin, sendmailtosuperuser } from './mailfunctions.js';

export default async function createDiscount(req,res) {

    try {
        var admintoken = req.get("Authorization")
        if (admintoken==null) {
            
        }
        
        const {expDate, expTime, discountRate, isForAllUser } = req.body
            
        var randint = randomInt(100)
        var discountId = discountRate*randint
        var createdDate = new Date()
        console.log(createdDate)
        var query = "SELECT * from discounts where percent_of_discount = $1 AND to_pop_up = $2"
        var result = await pool.query(query, [discountRate, isForAllUser])

        if (result.rowCount == 0) {
        query = "INSERT INTO discounts( percent_of_discount, created_at, expiry_date,expiry_time, is_active, to_pop_up) VALUES ($1,$2,$3,$4,$5,$6)"
            result = await pool.query(query, [discountRate, createdDate,expDate,expTime, true, isForAllUser ])
            if (result.rowCount > 0) {
                console.log("Query executed")
                if(isForAllUser) {
                    userAnnoucement(discountId)
                }
                
            sendmailtoadmin("New Discount Scheme is Created", `New Discount of ${discountRate} which expires on ${expDate} at ${expTime}. `)
            sendmailtosuperuser("New Discount Scheme is Created", `New Discount of ${discountRate} which expires on ${expDate} at ${expTime}. `)
            
            return res.status(200).json({
                    ok  :true,
                    message : "New discount is created!"
                })
            }
        }
        else{
            return res.status(409).json({
                ok : true,
                message : 'Same discount already exists'
            })
        }
    } catch (error) {
        console.log("Exception : ")
        console.log(error)
        return res.status(500).json({
            ok : false, 
            message : "Internal Server Error"
        })
    }
}