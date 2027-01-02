import { adminFetch } from "@/lib/adminFetch";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProfitInputsModal, { type ProfitInputs } from "./ProfitInputsModal";
import { SELF_DRIVER_ID } from "@/data/shared_data";

export interface ProfitBooking {
  id: string;
  booking_code: string;
  pickup_location: string;
  drop_location: string | null;
  name: string;
  fare: string | number;
  iscreditsused?: boolean | null;
  is_discount_used : boolean;
  driverid?: string | null;
  driver_id?: string | null;
  [field: string]: unknown;
}

interface ProfitCalcPageProps {
  bookings?: readonly ProfitBooking[];
  onCalculateProfit?: (booking: ProfitBooking, inputs: ProfitInputs) => void;
}

export default function ProfitCalcPage({
  bookings,
  onCalculateProfit,
}: ProfitCalcPageProps) {
  const [bookingData, setBookingData] = useState<ProfitBooking[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const displayedBookings = bookings ?? bookingData;

  useEffect(() => {
    if (bookings !== undefined) return;

    const controller = new AbortController();

    async function getBookingData() {
      try {
        const response = await adminFetch("/api/functions/get-bookings-without-net-profit-calc", {
          signal: controller.signal,
        });
        const data = await response.json();

        if (controller.signal.aborted) return;

        if (response.status === 404 && data?.ok === true) {
          setBookingData([]);
        } else if (response.ok && data?.ok === true && Array.isArray(data.bookingsdata)) {
          setBookingData(data.bookingsdata);
        } else {
          setLoadError(true);
        }
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      }
    }

    setLoadError(false);
    void getBookingData();
    return () => controller.abort();
  }, [bookings]);

  return (
    <section className="mx-auto w-full max-w-4xl" aria-labelledby="net-profit-heading">
      <h2 id="net-profit-heading" className="mb-5 text-2xl font-bold text-red-500">
        Net Profit Bookings
      </h2>

      {bookings === undefined && loadError ? (
        <p className="glass-panel p-5 text-red-400" role="alert">Could not load bookings.</p>
      ) : displayedBookings === null ? (
        <p className="glass-panel p-5 text-gray-300" role="status">Loading bookings…</p>
      ) : displayedBookings.length === 0 ? (
        <p className="glass-panel p-5 text-gray-300">
          No bookings are pending profit calculation.
        </p>
      ) : (
        <ul className="grid gap-3">
          {displayedBookings.map((booking) => {
            const route = `${booking.pickup_location} - ${booking.drop_location || "Drop not specified"}`;
            const fare = parseFare(booking.fare);

            return (
              <li
                key={booking.booking_code}
                className="glass-panel glass-responsive-row glass-booking-row flex items-center gap-3 p-4 sm:gap-5 sm:p-5"
              >
                <div>
                  <h3 className="text-base font-semibold text-white sm:text-lg">{route}</h3>
                  <p className="mt-1 text-sm text-gray-300">{booking.name}</p>
                </div>

                {fare === null ? (
                  <p className="ml-auto text-sm text-red-400">Booking fare unavailable</p>
                ) : (
                  <ProfitInputsModal
                    route={route}
                    fare={fare}
                    iscreditsused={booking.iscreditsused}
                    isdiscountused = {booking.is_discount_used}
                    self={(booking.driver_id ?? booking.driverid) === SELF_DRIVER_ID}
                    onSubmit={
                      onCalculateProfit
                        ? (inputs) => onCalculateProfit(booking, inputs)
                        : (inputs) => calculateProfit(booking.id, inputs)
                    }
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

async function calculateProfit(bookingid: string, inputs: ProfitInputs) {
  try {
    const response = await adminFetch("/api/functions/netprofitcalculation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...inputs, bookingid }),
    });
    const data = await response.json();

    if (!response.ok || data?.ok !== true) {
      toast.error(data?.message || "Could not calculate profit.");
      return;
    }

    toast.success("Profit calculated.");
  } catch(e) {
    console.log(e)
    toast.error("Could not calculate profit.");
  }
}

function parseFare(value: unknown): number | null {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) {
    return null;
  }

  const fare = Number(value);
  return Number.isFinite(fare) && fare >= 0 ? fare : null;
}
