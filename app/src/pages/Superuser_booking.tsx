import { superuserFetch } from "@/lib/adminFetch";
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import ChangeDriverForm from "@/components/ChangeDriverForm"


// AdminBookings logic reused for superuser actions
var bookingstateupdate = "select action"
var vehicleidofbooking = ""

export default function Superuser_booking () {
const [changingDriverFor, setChangingDriverFor] = useState<any>(null);
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState<string | null>(null);

    const [bookingsdata, setbookingsdata] = useState([])
    const [filtered, setFiltered] = useState([])
    const [search, setSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [page, setPage] = useState(1)
    const [selected, setSelected] = useState(null)
    const perPage = 10
    const [superuserdata, setsuperuserdata] = useState({})

    useEffect(()=>{
        getbookingdetails();
        getsuperuserdata();
    }, [])

    useEffect(() => {
        applyFilters()
    }, [bookingsdata, search, statusFilter])
    const getsuperuserdata = async()=>{
        console.log("running query 2")
        var superusertoken = localStorage.getItem("Superuser_token")
        const result = await superuserFetch("/api/functions/getsuperuserdata", {
            method : 'GET',
            headers : 
            {
                'Authorization' : superusertoken
            }
        })
        const finalresult = await result.json()
        if (finalresult.ok) {
            console.log("got the data")
            setsuperuserdata(finalresult.data)
        }
        else{
                console.log("error occurredddd")
            toast.error(finalresult.message)
        }
    }

    // AdminBookings confirm/reject/status logic
    const confirmBooking = async (booking_code: string) => {
        try {
            const res = await superuserFetch("/api/functions/update-booking", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("Superuser_token")}`,
                },
                body: JSON.stringify({ booking_code, status: "confirmed" }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error || "Failed to confirm booking");
            setMessage("✅ Booking confirmed successfully!");
            getbookingdetails();
        } catch (err: any) {
            setMessage("❌ " + err.message);
        }
    };

    const rejectBooking = async (booking_code: string) => {
        const reason = prompt("Enter rejection reason (optional):") || "";
        try {
            const res = await superuserFetch("/api/functions/update-booking", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("Superuser_token")}`,
                },
                body: JSON.stringify({ booking_code, status: "rejected", reason }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error || "Failed to reject booking");
            setMessage("❌ Booking rejected.");
            getbookingdetails();
        } catch (err: any) {
            setMessage("❌ " + err.message);
        }
    };

    const updatestatusofbooking = async (bookingid, pickup, destination, vehiclename, emailid, driverid, fare)=>{
        setLoading(true)
        const response = await superuserFetch("/api/functions/updatebookingstatus",{headers :{
            'Content-Type' : 'application/json'
        },
        method : "POST",
        body : JSON.stringify({
            pickup,destination,
            fare,
            bookingid, 
            vehiclename,
            driverid,
            status :bookingstateupdate,
            emailid,
            vehicleid :vehicleidofbooking
        })
        })
        const finalresponse = await response.json()
        setLoading(false)
        if (finalresponse.ok) {
            toast.success("Booking state updates successfully")
            getbookingdetails();
        }
        else{
            toast.error(`Error occurred ! ${finalresponse.message}`)
        }
    }
    const getbookingdetails = async () => {
        console.log("getting the booking details")
        const result = await superuserFetch("/api/functions/superuser_booking_details")
        const finalresponse = await result.json()
        if (finalresponse.ok) {
            console.log("got the result !")
            console.log(finalresponse.data)
            setbookingsdata(finalresponse.data)
        } 
        else{
            toast.error(finalresponse['message'])
        }
    }

    const bookings = Array.isArray(bookingsdata) ? bookingsdata : []

    const applyFilters = () => {
        let result = [...bookings]
        if (search) {
            result = result.filter(
                (b) =>
                    (b.name || "").toLowerCase().includes(search.toLowerCase()) ||
                    (b.booking_code || "").toLowerCase().includes(search.toLowerCase())
            )
        }
        if (statusFilter === "custom") {
            result = result.filter(
                (b) =>
                    !!b.custom_journey_details ||
                    (b.custom_rate !== undefined && b.custom_rate !== null) ||
                    !!b.custom_unit
            )
        } else if (statusFilter !== "all") {
            result = result.filter((b) => b.status === statusFilter)
        }
        setFiltered(result)
        setPage(1)
    }

    const totalPages = Math.ceil(filtered.length / perPage)
    const pageData = filtered.slice((page - 1) * perPage, page * perPage)

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                <h2 className="break-words text-2xl font-bold text-red-500">Bookings Overview</h2>
                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Search by name or code"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="glass-input p-2 bg-[#1A1A1A] border border-gray-700 rounded text-white placeholder-gray-400"
                    />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="glass-input p-2 bg-[#1A1A1A] border border-gray-700 rounded text-white"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="rejected">Rejected</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="custom">Custom Only</option>
                    </select>
                    <Button onClick={getbookingdetails} variant="primary">
                        Refresh
                    </Button>
                </div>
            </div>

    <div className="min-w-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4 mb-6">
  {[
    { label: "Total", count: bookings.length, color: "text-white" },
    { label: "Pending", count: bookings.filter((b) => b.status === "pending").length, color: "text-yellow-400" },
    { label: "Confirmed", count: bookings.filter((b) => b.status === "Confirmed").length, color: "text-green-400" },
    { label: "Rejected", count: bookings.filter((b) => b.status === "rejected").length, color: "text-red-500" },
    { label: "Started", count: bookings.filter((b) => b.status === "Started" || b.status === "in_progress").length, color: "text-yellow-200" },
    { label: "Completed", count: bookings.filter((b) => b.status === "Finished" || b.status === "completed").length, color: "text-blue-400" },
{ 
  label: "Total Profit", 
  count: `₹${bookings.reduce((sum, b) => 
    sum + (b.fare != null && b.status === "Finished" ? Number(b.fare) : 0)
  , 0)}`, 
  color: "text-green-300" 
}  ].map((stat) => (
    <div
      key={stat.label}
      className="glass-panel bg-[#1A1A1A] border border-gray-800 rounded-xl shadow-md p-4 text-center"
    >
      <p className="break-words text-gray-400 text-sm">{stat.label}</p>
      <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
    </div>
  ))}
</div>
            {/* Bookings Table */}
            <div className="glass-panel glass-table-scroll overflow-x-auto bg-[#111] border border-gray-800 rounded-xl shadow-lg">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="bg-[#1A1A1A] text-gray-300">
                            <th className="p-3 border-b border-gray-700">Code</th>
                            <th className="p-3 border-b border-gray-700">Customer</th>
                            <th className="p-3 border-b border-gray-700">Driver Name</th>
                            <th className="p-3 border-b border-gray-700">Vehicle</th>
                            <th className="p-3 border-b border-gray-700">Vehicle ID</th>
                            <th className="p-3 border-b border-gray-700">Journey</th>
                            <th className="p-3 border-b border-gray-700">Custom</th>
                            <th className="p-3 border-b border-gray-700">Pickup</th>
                            <th className="p-3 border-b border-gray-700">Status</th>
                            <th className="p-3 border-b border-gray-700">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pageData.map((b) => {
                            const hasCustom =
                                !!b.custom_journey_details ||
                                (b.custom_rate !== undefined && b.custom_rate !== null) ||
                                !!b.custom_unit

                            return (
                                <tr
                                    key={b.booking_code}
                                    className="hover:bg-[#1E1E1E] transition cursor-pointer"
                                    onClick={() => setSelected(b)}
                                >
                                    <td className="p-3 border-b border-gray-800 font-mono text-gray-300">
                                        {b.booking_code}
                                    </td>
                                    <td className="p-3 border-b border-gray-800">
                                        <div className="font-medium text-white">{b.name}</div>
                                        <div className="text-xs text-gray-500">{b.phone}</div>
                                    </td>
                                    <td className="p-3 border-b border-gray-800">
                                        {b.drivername || "-"} <br />
                                        {superuserdata['adminaccess'] && (
                                            <button onClick={e => {e.stopPropagation(); setChangingDriverFor(b)}}>Change the driver</button>
                                        )}
                                    </td>
                                    <td className="p-3 border-b border-gray-800 capitalize text-gray-400">
                                        {b.vehiclename || "-"}
                                    </td>
                                    <td className="p-3 border-b border-gray-800 capitalize text-gray-400">
                                        {b.vehicle_id || "-"}
                                    </td>
                                    <td className="p-3 border-b border-gray-800 capitalize text-gray-400">
                                        {b.journey_type || "-"}
                                    </td>
                                    <td className="p-3 border-b border-gray-800">
                                        {hasCustom ? (
                                            <span className="inline-block px-2 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-700">
                                                Yes
                                            </span>
                                        ) : (
                                            <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-gray-800 text-gray-500">
                                                No
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-3 border-b border-gray-800 text-gray-300">
                                        {b.pickup_location || "-"}
                                    </td>
                                    <td
                                        className={`p-3 border-b border-gray-800 font-semibold capitalize ${
                                            b.status === "pending"
                                                ? "text-yellow-400"
                                                : b.status === "confirmed"
                                                    ? "text-green-400"
                                                    : b.status === "rejected"
                                                        ? "text-red-500"
                                                        : b.status === "Started"
                                                            ? "text-yellow-200"
                                                            : b.status === "Finished"
                                                                ? "text-red-500 line-through"
                                                                : "text-gray-400"
                                        }`}
                                    >
                                        {b.status}
                                    </td>
                                    <td className="p-3 border-b border-gray-800 flex gap-2 flex-wrap">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={e => {e.stopPropagation(); setSelected(b)}}
                                        >
                                            View
                                        </Button>
                                        {superuserdata['can_change_booking_update']  && (
                                            <div>
                                                <Button
                                                    size="sm"
                                                    className="bg-green-600 hover:bg-green-700 text-white"
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        if (b.drivername != null) {
                                                            confirmBooking(b.booking_code)
                                                        } else {
                                                            toast.error("Please first select driver before proceeding.")
                                                        }
                                                    }}
                                                >
                                                    Confirm
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={e => {e.stopPropagation(); rejectBooking(b.booking_code)}}
                                                >
                                                    Reject
                                                </Button>
                                            </div>
                                        )}
                                        {superuserdata['adminaccess'] && b.status != "rejected" && b.status != "pending" && (
                                            <div>
                                                <select name="" id="" className="glass-input p-2 bg-[#1A1A1A] border border-gray-700 rounded text-white text-sm" onChange={ (e)=>{
                                                    e.stopPropagation();
                                                    bookingstateupdate = e.target.value
                                                    vehicleidofbooking = b.vehicle_id
                                                    updatestatusofbooking(b.booking_code, b.pickup_location, b.drop_location, b.vehiclename, b.email, b.driverid, b.fare)  
                                                }}>
                                                    <option value="None">None</option>
                                                    <option value="Started">started</option>
                                                    <option value="Confirmed">confirmed</option>
                                                    <option value="Rejected">rejected</option>
                                                    <option value="Finished">finished</option>
                                                </select>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>

                {/* Pagination */}
                <div className="glass-responsive-row flex justify-between items-center p-3 bg-[#1A1A1A] border-t border-gray-800 text-gray-400">
                    <span className="text-sm">
                        Page {page} of {totalPages || 1}
                    </span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page === 1}
                            onClick={() => setPage((p) => p - 1)}
                        >
                            Prev
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page === totalPages || totalPages === 0}
                            onClick={() => setPage((p) => p + 1)}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {selected && (
                <div className="glass-overlay fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div className="glass-panel glass-dialog bg-[#111] border border-gray-800 rounded-xl shadow-xl p-6 max-w-lg w-full text-gray-200">
                        <h2 className="break-words text-xl font-bold mb-4 text-red-500">
                            Booking Details
                        </h2>
                        <div className="space-y-2 text-sm text-gray-300">
                            <p><strong>Code:</strong> {selected.booking_code}</p>
                            <p><strong>Name:</strong> {selected.name} ({selected.phone})</p>
                            <p><strong>Email:</strong> {selected.email || "-"}</p>
                            <p><strong>Pickup:</strong> {selected.pickup_location}</p>
                            <p><strong>Drop:</strong> {selected.drop_location || "-"}</p>
                            <p><strong>Journey:</strong> {selected.journey_type || "-"}</p>
                            {selected.custom_journey_details && (
                                <p><strong>Custom Details:</strong> {selected.custom_journey_details}</p>
                            )}
                            {selected.custom_rate && (
                                <p><strong>Custom Rate:</strong> ₹{selected.custom_rate}</p>
                            )}
                            {selected.custom_unit && (
                                <p><strong>Unit:</strong> {selected.custom_unit}</p>
                            )}
                            {selected.depart_date && (
                                <p><strong>Depart:</strong> {new Date(selected.depart_date).toLocaleString()}</p>
                            )}
                            {selected.return_date && (
                                <p><strong>Return:</strong> {new Date(selected.return_date).toLocaleString()}</p>
                            )}
                            {selected.ride_date && (
                                <p><strong>Ride Date:</strong> {new Date(selected.ride_date).toLocaleString()}</p>
                            )}
                            <p><strong>Vehicle ID:</strong> {selected.vehicle_id || "-"}</p>
                            <p><strong>Coupon:</strong> {selected.coupon_code || "-"}</p>
                            <p><strong>Status:</strong> {selected.status}</p>
                            {selected.admin_comment && (
                                <p><strong>Admin Note:</strong> {selected.admin_comment}</p>
                            )}
                            <p><strong>Created:</strong> {selected.created_at ? new Date(selected.created_at).toLocaleString() : "-"}</p>
                            <p><strong>Updated:</strong> {selected.updated_at ? new Date(selected.updated_at).toLocaleString() : "-"}</p>
                        </div>
                        <div className="mt-4 flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setSelected(null)}>
                                Close
                            </Button>
                        </div>
                    </div>
                </div>
            )}
            {changingDriverFor && (
                <ChangeDriverForm
                    booking={changingDriverFor}
                    onClose={() => setChangingDriverFor(null)}
                    onDriverChanged={getbookingdetails}
                />
            )}
        </div>
    )
}