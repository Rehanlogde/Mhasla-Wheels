import { superuserFetch } from "@/lib/adminFetch";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import MatchingCustomersModal, { type MatchingCustomer } from "./MatchingCustomersModal";

const fieldClass = "glass-input w-full px-3";

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface Vehicle {
  vehicleid: string;
  vehiclename: string;
  capacity: number | string;
}

export default function SuperCreateBooking({ carid = "" }: { carid?: string }) {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [searchParams] = useSearchParams(); 
  const [vehicle, setVehicle] = useState(searchParams.get("carid") ?? carid);
  const [driver, setDriver] = useState("");
  const [departDate, setDepartDate] = useState("");
  const [departTime, setDepartTime] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [returnTime, setReturnTime] = useState("");
  const [customDetails, setCustomDetails] = useState("");
  const [customRate, setCustomRate] = useState("");
  const [customUnit, setCustomUnit] = useState("");
  const [members, setMembers] = useState("");
  const [fare, setFare] = useState("");
  const [journeyType, setJourneyType] = useState("one_way");
  const [matchingcustname, setcustname] = useState<MatchingCustomer[]>([]);
  const [showMatches, setShowMatches] = useState(false);
  const [searching, setSearching] = useState(false);
  const [places, setPlaces] = useState<string[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<{ id: string; name: string }[]>([]);
  const capacity = Number(vehicles.find(({ vehicleid }) => vehicleid === vehicle)?.capacity);
const [show, setshow] = useState(false)
  async function getBookingOptions() {
    try {
      const [placesResponse, vehiclesResponse, driversResponse] = await Promise.all([
        superuserFetch("/api/functions/get-place-name"),
        superuserFetch("/api/functions/get-vehicles"),
        superuserFetch("/api/functions/getdriversdetailforbookingmodule"),
      ]);
      const placesData = await placesResponse.json();
      const fleetData = await vehiclesResponse.json();

      if (placesResponse.ok && placesData.ok && Array.isArray(placesData.data)) {
        setPlaces([...new Set<string>(placesData.data)].sort());
      } else {
        toast.error("Could not load pickup and drop locations.");
      }

      if (vehiclesResponse.ok && fleetData.ok && Array.isArray(fleetData.vehiclesdata)) {
        setVehicles(fleetData.vehiclesdata);
      } else {
        toast.error("Could not load vehicles.");
      }

      const driversData = await driversResponse.json();
      if (driversResponse.ok && driversData.ok && Array.isArray(driversData.driversnameandid)) {
        setDrivers(driversData.driversnameandid);
      } else {
        toast.error("Could not load drivers.");
      }
    } catch {
      toast.error("Could not load booking options.");
    }
  }
    const getSuperuserDataasync =async () => {
        var superusertoken = localStorage.getItem("Superuser_token")
        if (superusertoken ==null) {
            window.location.href = "/superuser/login"
        }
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
            setshow(finalresult.data['can_create_new_bookings'])
        }
        else{
                console.log("error occurredddd")
            toast.error(finalresult.message)
        }
    }
    useEffect(()=>{
        getSuperuserDataasync()
    },[])

  useEffect(() => {
    if (journeyType === "customize") return;

    setFare("");
    if (!pickup || !drop || pickup === drop || !capacity) return;

    let ignore = false;
    async function calculateFare() {
      try {
        const response = await superuserFetch("/api/functions/fare-calculation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: pickup,
            destination: drop,
            seatsbooking: journeyType === "shared",
            capacity,
          }),
        });
        const result = await response.json();
        if (ignore) return;

        const rate = Number(result.rate);
        if (response.ok && result.ok && result.rate != null && Number.isFinite(rate)) {
          setFare(String(journeyType === "round_trip" ? rate * 2 : rate));
        } else {
          toast.error("Could not find a fare for this route and vehicle.");
        }
      } catch {
        if (!ignore) toast.error("Could not calculate fare.");
      }
    }

    void calculateFare();
    return () => { ignore = true; };
  }, [pickup, drop, journeyType, capacity]);

  async function getCustomerDetails() {
    const name = customerName.trim();
    if (!name || searching) return;

    setSearching(true);
    try {
      const query = new URLSearchParams({ customername: name });
      const token = localStorage.getItem("Superuser_token");
      const response = await superuserFetch(`/api/functions/getmathcingcustomers?${query}`, {
        headers: { Authorization: `Bearer ${token ?? ""}` },
      });
      const result = await response.json();

      if (response.status === 404) {
        setcustname([]);
      } else if (response.ok && Array.isArray(result.data)) {
        setcustname(result.data);
      } else {
        toast.error(result.message || "Could not fetch customer details.");
        return;
      }

      setShowMatches(true);
    } catch {
      toast.error("Could not fetch customer details.");
    } finally {
      setSearching(false);
    }
  }

  async function createBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const selectedVehicle = vehicles.find(({ vehicleid }) => vehicleid === vehicle);
    const totalFare = Number(fare);
    if (!customerId || !customerName.trim() || !email.trim() || !selectedVehicle ||
        !pickup || !drop || !departDate || !departTime || !fare.trim() ||
        !Number.isFinite(totalFare) || totalFare < 0) {
      toast.error("Select a customer and vehicle, then fill in the route, pickup date and time, and fare.");
      return;
    }

    const roundTrip = journeyType === "round_trip";
    const customTrip = journeyType === "customize";
    if (roundTrip && (!returnDate || !returnTime || `${returnDate}T${returnTime}` < `${departDate}T${departTime}`)) {
      toast.error("Enter a return date and time on or after pickup.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await superuserFetch("/api/functions/create-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: customerId,
          name: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address,
          pickup_location: pickup,
          drop_location: drop,
          journey_type: journeyType,
          depart_date: departDate,
          depart_time: departTime,
          return_date: roundTrip ? returnDate : null,
          return_time: roundTrip ? returnTime : null,
          custom_journey_details: customTrip ? customDetails : null,
          custom_rate: customTrip ? customRate : null,
          custom_unit: customTrip ? customUnit : null,
          vehicle_id: selectedVehicle.vehicleid,
          vehiclename: selectedVehicle.vehiclename,
          members: members || null,
          driver_id: driver || null,
          fare: totalFare,
          coupon_code: "",
          couponcode: "",
          iscreditused: false,
          totalCredits: 0,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.booking?.booking_code) {
        toast.error(result.message || "Could not create booking.");
        return;
      }

      toast.success(`Booking ${result.booking.booking_code} created.`);
      navigate("/admin/bookings");
    } catch {
      toast.error("Could not create booking.");
    } finally {
      setSubmitting(false);
    }
  }

  if (show === false) return <p>not authorized</p>;

  return (
    <section className="mx-auto max-w-3xl" aria-labelledby="create-booking-heading">
      <h2 id="create-booking-heading" className="mb-5 text-2xl font-bold text-red-500">
        Create Booking
      </h2>

      <form className="glass-panel p-5 sm:p-6" onSubmit={createBooking}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1">
            Customer name
            <input type="text" value={customerName} onChange={(event) => { setCustomerName(event.target.value); setCustomerId(""); }} className={fieldClass} />
          </label>
          <Button
            type="button"
            variant="primary"
            className="self-end"
            onClick={getCustomerDetails}
            disabled={searching || !customerName.trim()}
          >
            {searching ? "Searching…" : "Search for Customer"}
          </Button>
          <label className="grid gap-1">
            Customer phone
            <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Customer email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Address
            <input type="text" value={address} onChange={(event) => setAddress(event.target.value)} className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Pickup location
            <select
              value={pickup}
              onChange={(event) => {
                setPickup(event.target.value);
                if (event.target.value === drop) setDrop("");
              }}
              className={fieldClass}
            >
              <option value="">Select pickup location</option>
              {places.map((place) => <option key={place}>{place}</option>)}
            </select>
          </label>
          <label className="grid gap-1">
            Drop location
            <select value={drop} onChange={(event) => setDrop(event.target.value)} className={fieldClass}>
              <option value="">Select drop location</option>
              {places.filter((place) => place !== pickup).map((place) => <option key={place}>{place}</option>)}
            </select>
          </label>
          <label className="grid gap-1">
            Journey type
            <select value={journeyType} onChange={(event) => setJourneyType(event.target.value)} className={fieldClass}>
              <option value="one_way">One Way</option>
              <option value="round_trip">Round Trip</option>
              <option value="shared">Shared / Seat</option>
              <option value="customize">Customize</option>
            </select>
          </label>
          <label className="grid gap-1">
            Vehicle
            <select value={vehicle} onChange={(event) => setVehicle(event.target.value)} className={fieldClass}>
              <option value="">Select vehicle</option>
              {vehicle && !vehicles.some(({ vehicleid }) => vehicleid === vehicle) && <option value={vehicle}>{vehicle}</option>}
              {vehicles.map(({ vehicleid, vehiclename, capacity }) => (
                <option key={vehicleid} value={vehicleid}>{vehiclename} ({capacity} seats)</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1">
            Driver
            <select value={driver} onChange={(event) => setDriver(event.target.value)} className={fieldClass}>
              <option value="">Select driver</option>
              {drivers.map(({ id, name }) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
          </label>
          <div>
            <label htmlFor="departDate" className="mb-1 block">Pickup Date & Time</label>
            <ReactDatePicker
              id="departDate"
              selected={departDate ? new Date(`${departDate}T${departTime || "00:00"}`) : null}
              onChange={(date: Date | null) => {
                setDepartDate(date ? formatLocalDate(date) : "");
                setDepartTime(date ? date.toTimeString().slice(0, 5) : "");
              }}
              showTimeSelect
              dateFormat="MMMM d, yyyy h:mm aa"
              placeholderText="Select date and time"
              wrapperClassName="w-full"
              className={fieldClass}
              minDate={new Date()}
            />
          </div>
          {journeyType === "round_trip" && (
            <div>
              <label htmlFor="returnDate" className="mb-1 block">Return Date & Time</label>
              <ReactDatePicker
                id="returnDate"
                selected={returnDate ? new Date(`${returnDate}T${returnTime || "00:00"}`) : null}
                onChange={(date: Date | null) => {
                  setReturnDate(date ? formatLocalDate(date) : "");
                  setReturnTime(date ? date.toTimeString().slice(0, 5) : "");
                }}
                showTimeSelect
                dateFormat="MMMM d, yyyy h:mm aa"
                placeholderText="Select date and time"
                wrapperClassName="w-full"
                className={fieldClass}
                minDate={departDate ? new Date(`${departDate}T00:00`) : new Date()}
              />
            </div>
          )}
          {journeyType === "customize" && (
            <>
              <label className="grid gap-1 sm:col-span-2">
                Custom journey details
                <textarea value={customDetails} onChange={(event) => setCustomDetails(event.target.value)} className={fieldClass} rows={3} />
              </label>
              <label className="grid gap-1">
                Custom rate (₹)
                <input type="number" value={customRate} onChange={(event) => setCustomRate(event.target.value)} className={fieldClass} min="0" step="0.01" />
              </label>
              <label className="grid gap-1">
                Rate unit
                <select value={customUnit} onChange={(event) => setCustomUnit(event.target.value)} className={fieldClass}>
                  <option value="">Select unit</option>
                  <option value="km">Per Km</option>
                  <option value="hour">Per Hour</option>
                  <option value="day">Per Day</option>
                  <option value="trip">Per Trip</option>
                </select>
              </label>
            </>
          )}
          <label className="grid gap-1">
            Number of members
            <input type="number" value={members} onChange={(event) => setMembers(event.target.value)} className={fieldClass} min="1" />
          </label>
          <label className="grid gap-1">
            Booking fare (₹)
            <input type="number" value={fare} onChange={(event) => setFare(event.target.value)} className={fieldClass} min="0" step="0.01" />
          </label>
        </div>
        <Button className="mt-5" type="submit" variant="primary" disabled={submitting}>
          {submitting ? "Creating…" : "Create booking"}
        </Button>
      </form>
      <MatchingCustomersModal
        matchingcustname={matchingcustname}
        open={showMatches}
        onClose={() => setShowMatches(false)}
        onSelect={(customer) => {
          setCustomerId(customer.id);
          setCustomerName(customer.name);
          setPhone(customer.phone || "");
          setEmail(customer.email || "");
          setShowMatches(false);
          void getBookingOptions();
        }}
      />
    </section>
  );
}
