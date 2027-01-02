import { jwtDecode } from "jwt-decode"
import { pool } from "../db.js"

export default async function getDiscounts(req,res) {
    try {
        var token = req.get("Authorization")
            console.log(`Token recieved  : ${token}`)

        var decodedtoken = jwtDecode(token)
        console.log(decodedtoken)
        var query = "SELECT * from discounts where is_active = $1 AND to_pop_up = $2"
        var result = await pool.query(query, [true, true])
        if (result.rowCount > 0) {

                const query2 = `
SELECT d.*, d.totalcount
FROM (
  SELECT *,
    (
      SELECT COUNT(*)
      FROM customer_discounts AS cd
      WHERE cd.customer_id = $1
              AND cd.discount_id = discounts.discount_id
              
    ) AS totalcount
  FROM discounts
) AS d
WHERE d.totalcount = 0 AND d.is_active = TRUE AND d.to_pop_up = TRUE;
`;

                const result2 = await pool.query(query2, [decodedtoken['id']]);
                
                if(result2.rowCount ==0)
                {
                    return res.status(404).json({
                        ok : false,
                        message : "No discounts found !"
                    })

                }
                return res.status(200).json({
                message : "Found the discount",
                discounts : result2.rows
            })
        }
        else{
            return res.status(404).json({
                message : "No discounts found !"
            })
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            ok : false,
            message : "Internal Server Error"
        })
    }
}