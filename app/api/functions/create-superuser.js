import {pool} from '../db.js';
import bcrypt from "bcrypt";
export default async function handlecreationofsuperuser(event) {
    
    try{
        const requesteddata = JSON.parse(event.body);
        console.log(requesteddata)
        
        requesteddata.password = await bcrypt.hash(requesteddata.password, 10)
        const values = Object.values(requesteddata)
        console.log(values)
        const dbquery = `INSERT INTO superuser(name, location, contact_number, email, password) VALUES($1,$2,$3,$4,$5)`

        await pool.query(dbquery, values)
        
        var query2 = 'SELECT id FROM superuser where email = $1'
  console.log("This is request data email ")
  console.log(requesteddata.email)
        var result =  await pool.query(query2, [values[3]])
          if (result.rowCount > 0) {
            var permissionInsertQuery = "INSERT INTO superuser_privileges(superuser_id, can_change_booking_update, can_create_new_bookings) VALUES($1,$2,$3)"
              var insertionresult = await pool.query(permissionInsertQuery,[result.rows[0]['id'], false, false])
              return {
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                statuscode : 200,
                message: "Created !!",
              }),
            }
    }   
      

    } 
    catch(error)
    {
        console.log("passing error", error)
    return {
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        statuscode : 500,
        message: "Internal Error",
      }),
    }
}
}