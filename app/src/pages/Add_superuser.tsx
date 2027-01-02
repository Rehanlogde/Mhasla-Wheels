import { adminFetch } from "@/lib/adminFetch";

import {Button} from "@/components/ui/button"; 

import { useEffect, useState } from "react";
import { Head } from "react-day-picker";
import { toast } from "sonner";
 export default function Addsuperuser_element() {
    
    const [drivername, changedrivername] = useState("")
    const [drivercontactnumber, changecontactnumber] = useState(0)
    const [driverlocation, changelocation] = useState("")
    const [driveremail, changeemail] = useState("")
    const [password, changepassword] = useState("")
    const [creatinguser, changecreateuser] =  useState(false)
const [superusersdata, setsuperuserdata] = useState([])
const [savingPermission, setSavingPermission] = useState(false)
const [reload, setreload] = useState(0)
useEffect(()=>{
  getsuperuserdata()
}, [reload])

const deletesuperuser = async(email : string) =>{
  const result = await adminFetch("/api/functions/deletesuperuser", {
    headers : {
      'Content-type' : 'application/json'
    },
    method  : "post",
    body : JSON.stringify({
      emailid : email
    })
  })
  const finalresult = await result.json()

  if (finalresult.ok ) {
    toast.success(finalresult.message)
    setreload(reload+1)
  }
  else{
    toast.error(finalresult.message)
  }
}
    const getsuperuserdata = async () => {
      const result = await adminFetch("/api/functions/get-super-user-data", {
        headers : {
          Authorization: `Bearer ${localStorage.getItem("ADMIN_TOKEN") ?? ""}`
        },
        method : 'GET',
        
      })
      const finalresult =  await result.json()

      if (finalresult.ok ) {
        setsuperuserdata(Array.isArray(finalresult.actualData) ? finalresult.actualData : [])
        
      }
      else{
        toast.error(finalresult.message)
      }
      
    }

    const adddriver = async ()=>{
        console.log("addding....")
        const res = await adminFetch("/api/functions/create-superuser",{
            headers : {
                "Content-Type" : 'application/json'

            },
            method  : 'POST',
            body : JSON.stringify({
                drivername, driverlocation, drivercontactnumber, driveremail, password
            })
                })
                console.log("request sent ha")

        const finalres = await res.json()
          var msg  = "";
        console.log("got response")

        if (finalres.statuscode != 200) {
          console.log("got erorr")
          msg = "got error : " + finalres.message
            toast.error(msg)
          }
        else{
          console.log("created")
          msg  =  finalres.message
            toast.success(msg)

            setreload(reload+1)
            resetinputs()
  
        }
    }
    
    async function savePermission(userId: string, permission: string, allowed: boolean) {
      setSavingPermission(true);
      try {
        const response = await adminFetch("/api/functions/superuser-permissions", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("ADMIN_TOKEN") ?? ""}`,
          },
          body: JSON.stringify({ userId, permission, allowed }),
        });
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.message || "Could not update permission.");

        setsuperuserdata((users) => users.map((user) =>
          user.id === userId ? { ...user, [permission]: allowed } : user
        ));
        toast.success("Permission updated.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not update permission.");
      } finally {
        setSavingPermission(false);
      }
    }


    const resetinputs = ()=>{

changedrivername("")
changelocation("")
changepassword("")
changecontactnumber(0)
changeemail("")
    changecreateuser(false)
    }
 return (
  <div className="glass-content glass-panel space-y-8 p-5 sm:p-8">
    <div className="flex justify-center">
    
      <form
        className="glass-panel bg-card text-card-foreground shadow-card border border-border rounded-2xl p-5 sm:p-8 w-full max-w-sm"
        onSubmit={(e)=>{
          changecreateuser(true)
          e.preventDefault()
            console.log("calling add driver")
            adddriver()
        }}

      >
        {/* Title */}
        <h1 className="break-words text-3xl font-bold mb-6 text-center text-white">
          Add Superuser 

        </h1>
        <p><b>Note:</b> superusers will be having the access to the booking data (read only)</p>
        {/* Username */}
        <br />
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-gray-300">
Superuser's name
          </label>
          <input
            type="text"
            value= {drivername}
            onChange={(value)=>{changedrivername(value.target.value)}}
            required
            className="glass-input w-full px-4 py-2 rounded-md bg-[#111] text-white border border-gray-600 focus:ring-2 focus:ring-red-600 outline-none transition"
            placeholder="Enter username"
          />
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1 text-gray-300">
            Superuser's location
          </label>
          <input
            type="text"
            value={driverlocation}
            onChange={(value) =>changelocation(value.target.value)}
            required
            className="glass-input w-full px-4 py-2 rounded-md bg-[#111] text-white border border-gray-600 focus:ring-2 focus:ring-red-600 outline-none transition"
            placeholder="Enter location"
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1 text-gray-300">
            superuser's contact number
          </label>
          <input
            type="number"
            value= {(drivercontactnumber!=0) ?drivercontactnumber : ""}
            onChange={(value) =>changecontactnumber(Number(value.target.value))} 
            required
            className="glass-input w-full px-4 py-2 rounded-md bg-[#111] text-white border border-gray-600 focus:ring-2 focus:ring-red-600 outline-none transition"
            placeholder="Enter email"
          />
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1 text-gray-300">
            superuser's email id
          </label>
          <input
            type="email"
            value={driveremail}
            onChange={(value) =>changeemail(value.target.value)} 
            required
            className="glass-input w-full px-4 py-2 rounded-md bg-[#111] text-white border border-gray-600 focus:ring-2 focus:ring-red-600 outline-none transition"
            placeholder="Enter email"
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-sm font-medium mb-1 text-gray-300">
            Password
          </label>
          <input
            type="text"
            value={password}
            onChange={(value) =>changepassword(value.target.value)}
            required
            className="glass-input w-full px-4 py-2 rounded-md bg-[#111] text-white border border-gray-600 focus:ring-2 focus:ring-red-600 outline-none transition"
            placeholder="Enter password"
          />
        </div>

        <Button
          type="submit"
          disabled = {creatinguser}
          variant="primary"
          className="w-full py-2 text-lg font-semibold rounded-full"
        >
            {creatinguser  ? "Creating...." : "Create Supseruser"}
        </Button>
      </form>
    </div>
  <div className="mx-auto w-full max-w-4xl">

  <h2 className="break-words text-xl font-bold text-white mb-3">Existing Superusers</h2>

  <div className="glass-panel glass-table-scroll overflow-x-auto bg-[#111] border border-gray-800 rounded-xl">
    <table className="w-full text-sm text-left">
      <thead className="bg-[#1A1A1A] text-gray-300">
        <tr>
          <th className="p-3 border-b border-gray-700">Name</th>
          <th className="p-3 border-b border-gray-700">Email</th>
          <th className="p-3 border-b border-gray-700">Contact</th>
          <th className="p-3 border-b border-gray-700">Location</th>
          {superuserPermissionColumns.map(({ key, label }) => (
            <th key={key} scope="col" className="p-3 border-b border-gray-700">{label}</th>
          ))}
          <th className="p-3 border-b border-gray-700">Action</th>
        </tr>
      </thead>

      <tbody>
        {superusersdata.map((user: any, index) => (
          <tr key={user.id ?? index} className="border-b border-gray-800 hover:bg-[#1E1E1E]">
            <td className="p-3 text-white">{user.name}</td>
            <td className="p-3 text-gray-300">{user.email}</td>
            <td className="p-3 text-gray-300">{user.contact_number}</td>
            <td className="p-3 text-gray-300">{user.location}</td>
            {superuserPermissionColumns.map(({ key, label }) => (
              <td key={key} className="p-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-red-500"
                  aria-label={`${label} for ${user.name || user.email}`}
                  checked={user[key] === true}
                  disabled={savingPermission}
                  onChange={(event) => void savePermission(user.id, key, event.target.checked)}
                />
              </td>
            ))}

            <td className="p-3">
              <button
                className="text-red-500 hover:text-red-700"
                onClick={() => {
                  const confirmDelete = window.confirm("Are you sure to delete?");
                  if (confirmDelete) {
                    deletesuperuser(user.email);
                  }
                  
                }}
              >
                🗑️
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
    </div>
    )
}
const superuserPermissionColumns = [
  { key: "adminaccess", label: "Admin Access" },
  { key: "can_change_booking_update", label: "Update Bookings" },
  { key: "can_create_new_bookings", label: "Create Bookings" },
];
