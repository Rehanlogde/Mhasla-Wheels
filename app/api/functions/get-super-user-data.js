import { jwtDecode } from "jwt-decode"
import { pool } from "../db.js"

export default async function Getsuperuserdata(req,res) {
    try{
        var token = req.get('Authorization')
        console.log(token)
        var decodedtoken = jwtDecode(token)
        console.log("Decoded token")
        console.log(decodedtoken)
        console.log(decodedtoken['id'])

    var dbquery = `

select s.*, permissions.* from superuser as s 
inner join superuser_privileges as permissions
on s.id = permissions.superuser_id
where permissions.superuser_id = $1;`
    const result = await pool.query(dbquery, [decodedtoken['id']])

    if (result.rowCount >0) {
        console.log('got the data', result.rows)
        return res.json({
            ok : true,
            data : result.rows[0]
        })
    }
    else{
        console.log("got no data")
        return  res.json({
            ok : false,
            message : "unable to get the super user with the name!"
        });
    }
    }
    catch(E)
    {
        console.log(E)
        return res.json({
            ok : false,
            message : "Internal server error"
        })
    }
}