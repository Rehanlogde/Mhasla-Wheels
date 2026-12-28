import { pool } from "../db.js"
import { sendmail, sendmailtoadmin } from "./mailfunctions.js"

export default async function userAnnoucement(discountid) {
    
    try {
        var query = "SELECT email from customers"
        
        var result = await pool.query(query)
console.log("Dhindhora peeth raha hu")
        if (result.rowCount > 0) {
            console.log(result.rows)
            for (let index = 0; index < result.rows.length; index++) {
                const entity = result.rows[index]

                 sendmail("New Discount Scheme", entity['email'], "You have recieved a new Discount please visit <a href='mhaslawheels.co.in'/>mhasla wheels <a/> to claim it")
            
            }
        }
        else{
            return
        }
    } catch (error) {
        
    }
}