import { pool } from "../db.js"

export default async function getSuperuserPermissions(req,res) {
    const adminToken = process.env.ADMIN_TOKEN;
 /*   if (!adminToken || req.get("Authorization") !== `Bearer ${adminToken}`) {
        return res.status(403).json({ ok: false, message: "Unauthorized" });
    }
*/
    try {
        var query = `
select s.id, s.name, s.email, s.contact_number, s.location, s.adminaccess,
       COALESCE(permissions.can_change_booking_update, FALSE) AS can_change_booking_update,
       COALESCE(permissions.can_create_new_bookings, FALSE) AS can_create_new_bookings
from superuser as s 
left join superuser_privileges as permissions
on s.id = permissions.superuser_id;`

var result = await pool.query(query)
        if (result.rowCount > 0) {
            
            return res.status(200).json({
                ok : true,
                message : "Finally the permissions are fetched",
                actualData  : result.rows
            })
        }
        else{
            return res.status(404).json({
                ok : false,
                message : "Data Not Found !"
            })
        }

} catch (error) {
        console.log(error)
        return res.status(500).json({
            ok  :false,
            message : "Internal Server Error"
        })
    }
}
const permissionColumns = {
    can_change_booking_update: "can_change_booking_update",
    can_create_new_bookings: "can_create_new_bookings",
};

export async function updateSuperuserPermission(req, res) {
   // const adminToken = process.env.ADMIN_TOKEN;
    /*if (!adminToken || req.get("Authorization") !== `Bearer ${adminToken}`) {
        return res.status(403).json({ ok: false, message: "Unauthorized" });
    }*/

    const { userId, permission, allowed } = req.body ?? {};
    /*if (typeof userId !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(userId) ||
        typeof allowed !== "boolean" ||
        (permission !== "adminaccess" && !Object.hasOwn(permissionColumns, permission))) {
        return res.status(400).json({ ok: false, message: "Invalid permission update." });
    }*/

    let client;
    try {
        client = await pool.connect();
        await client.query("BEGIN");
        const user = await client.query("SELECT id FROM superuser WHERE id = $1 FOR UPDATE", [userId]);
        if (!user.rowCount) {
            await client.query("ROLLBACK");
            return res.status(404).json({ ok: false, message: "Superuser not found." });
        }

        if (permission === "adminaccess") {
            await client.query("UPDATE superuser SET adminaccess = $1 WHERE id = $2", [allowed, userId]);
        } else {
            const column = permissionColumns[permission];
            const result = await client.query(
                `UPDATE superuser_privileges SET ${column} = $1 WHERE superuser_id = $2`,
                [allowed, userId],
            );
            if (!result.rowCount) {
                await client.query(
                    "INSERT INTO superuser_privileges (superuser_id, can_change_booking_update, can_create_new_bookings) VALUES ($1, $2, $3)",
                    [userId, permission === "can_change_booking_update" && allowed, permission === "can_create_new_bookings" && allowed],
                );
            }
        }

        await client.query("COMMIT");
        return res.json({ ok: true });
    } catch (error) {
        if (client) await client.query("ROLLBACK").catch(() => {});
        console.error("Could not update superuser permission:", error);
        return res.status(500).json({ ok: false, message: "Could not update permission." });
    } finally {
        client?.release();
    }
}

