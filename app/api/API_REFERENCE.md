# Mhasla Wheels API reference

This reference covers the endpoints registered in [server.js](server.js). Web paths below are relative to `/api/functions`, and mobile app paths are relative to `/app/api`. Paths and field names preserve the spelling and casing used by the server.

Body shapes use field names with types where useful. A `?` marks an optional field. Send JSON with `Content-Type: application/json` unless the row specifies multipart. A dash means no request body. For routes registered with `app.all`, the method shown is the one enforced by the handler or the intended client method.

**Admin bearer** means `Authorization: Bearer <admin-token>`. **Admin header** means `x-admin-token: <admin-token>`. Other uses of `Authorization` are described on their respective rows.

## Web API

### Accounts and verification

| Method | Endpoint | Purpose | Expected input |
| --- | --- | --- | --- |
| POST | `/admin-login` | Sign in an admin. | `{username, password}` |
| POST | `/customer-login` | Sign in a customer. | `{email, password}` |
| POST | `/customer-register` | Create a customer account. | `{name, email, password, phone?}` |
| POST | `/driver-login` | Sign in a driver. | `{username, password}` |
| POST | `/superuser-login` | Sign in a superuser. | `{username, password}` |
| POST | `/vehiclelogin` | Sign in a vehicle account for the vehicle dashboard. | `{vehicleid, password}` |
| POST | `/savingtheonetapsignupdata` | Find or create a customer from Google One Tap profile data. | `{userdata: {email, name?, given_name?}}` |
| POST | `/checkuseremail` | Check whether a customer email is registered. | `{email}` |
| POST | `/emailcodesending` | Send an email verification code. | `{emailid}` |
| POST | `/emailverification` | Verify an emailed code. | `{email, code: string}` |
| POST | `/checkphonenumberofcustomer` | Check whether a customer has a phone number on file. | `{userid}` |
| POST | `/addphonenumber` | Save a customer's phone number. | `{userid, phonenumber}` |
| POST | `/phonenumbercodegenerator` | Generate and send a phone verification code. | `{useremail, phonenumber}` |
| POST | `/phone-number-verification` | Verify and consume a phone verification code. | `{useremail, code: string}` |
| POST | `/update-profile` | Update a customer's display name. | `{user_id, name}` |
| GET | `/getusers` | List customer records for admins. | — |

### Bookings and trip operations

| Method | Endpoint | Purpose | Expected input |
| --- | --- | --- | --- |
| POST | `/create-booking` | Create a web booking and send booking notifications. | [Booking JSON](#booking-json). Limited to five attempts per IP per hour. |
| GET | `/get-booking` | Retrieve a booking by its public booking code. | Query `?code=<booking-code>`. |
| GET | `/get-bookings` | List bookings for the admin dashboard. | —. Admin bearer. |
| GET | `/get-customer-bookings` | List bookings for a customer. | Query `?customer_id=<customer-id>`. |
| GET | `/superuser_booking_details` | List booking details for the superuser dashboard. | — |
| GET | `/get-vehicle-booking-data` | List upcoming bookings assigned to the signed-in vehicle. | —. Header `Authorization: <vehicle-login-token>` with the raw token. |
| POST | `/update-booking` | Change the booking status using the handler's allowed transitions. | `{booking_code, status, reason?}`. `pending` can become `confirmed` or `rejected`, and `confirmed` can become `completed`. |
| POST | `/updatebookingstatus` | Update trip status and related vehicle availability and notifications. | `{bookingid, status, vehicleid, emailid, pickup, destination, vehiclename, driverid, fare}`. `bookingid` is the booking code. Status branches use `Confirmed`, `Started`, `Finished`, and `Rejected`. |
| POST | `/change-driver-for-booking` | Reassign a booking to another driver and email the customer. | `{driverselected, bookingdata: {id, email, name, pickup_location, drop_location?, journey_type?, vehiclename?, depart_date?, depart_time?, return_date?, return_time?, members?, fare?, address?}}`. `driverselected` is the new driver ID and `bookingdata.id` is the booking record ID. |

### Drivers and superusers

| Method | Endpoint | Purpose | Expected input |
| --- | --- | --- | --- |
| POST | `/create-driver` | Create a driver account. | `{drivername, driverlocation, drivercontactnumber, driveremail, password}` in this order. |
| GET | `/showdrivers` | List existing drivers for management. | — |
| GET | `/getdriversdetailforbookingmodule` | List drivers for the booking form. | — |
| POST | `/driverdeletion` | Delete a driver by ID. | `{driverid}` |
| POST | `/create-superuser` | Create a superuser account. | `{drivername, driverlocation, drivercontactnumber, driveremail, password}` in this order. |
| GET | `/getsuperuserdata` | Retrieve the first superuser record for the superuser dashboard. | — |
| GET | `/getsuperuserdataforadmin` | List superuser records for the admin dashboard. | — |
| POST | `/makesuperuseradminaccess` | Toggle the superuser admin-access setting. | `{toallow: boolean}`. Send the current setting. The handler stores its inverse. |
| POST | `/deletesuperuser` | Delete a superuser by email. | `{emailid}` |

### Fleet and images

| Method | Endpoint | Purpose | Expected input |
| --- | --- | --- | --- |
| GET | `/get-vehicles` | List fleet vehicles for the website. | — |
| POST | `/getvehiclesnamebyid` | Look up a fleet vehicle's name by ID. | `{vehicleid}` |
| POST | `/add-vehicles` | Add a fleet vehicle and save its image. | Multipart fields `vehicleid`, `vechiclename`, `vehiclesafety`, `capacity`, `year`, `priceperkm`, optional `imagename`, and file `imagedata` (JPEG, PNG, WebP, or AVIF). |
| POST | `/editFleetVehicle` | Edit a fleet vehicle's details. | `{vehiclename, vehicleid, capacity, year, safetydescription, priceperkm}` |
| POST | `/deleteFleetVehicle` | Remove a fleet vehicle by ID. | `{vehicleid}` |
| POST | `/create-vehicle` | Create a vehicle record in the separate `vehicles` table. | `{name, type?, capacity?, per_km_rate?, base_rate?, image_url?, availability?: boolean}`. Admin bearer. |
| POST, PUT | `/update-vehicle` | Update fields on a record in the `vehicles` table. | `{id, ...updates}`. Provide one or more fields such as `name`, `type`, `capacity`, `per_km_rate`, `base_rate`, `image_url`, or `availability`. Admin bearer. |
| POST | `/upload-vehicle-image` | Store an image on a vehicle record. | Multipart field `vehicle_id` and file `file` (JPEG, PNG, or WebP, up to 2 MiB). Admin bearer. |
| GET | `/vehicle-image` | Serve the stored vehicle image. | Query `?id=<vehicle-id>`. |
| POST | `/remove-vehicle-image` | Remove the stored image from a vehicle record. | `{vehicle_id}`. Admin bearer. |

### Fares, coupons, and credits

| Method | Endpoint | Purpose | Expected input |
| --- | --- | --- | --- |
| POST | `/fare-calculation` | Look up the per-seat or one-way rate for a route and vehicle capacity. | `{source, destination, seatsbooking: boolean, capacity}` |
| GET | `/get-place-name` | List place names from the fare data. | — |
| GET | `/get-fares-admin` | List configured fares for admins. | — |
| POST | `/insert-new-fare` | Add a route fare. | `{pickup, destination, capacity, onewayrate, seatrate}` |
| PUT | `/update-fare` | Update a route fare. | `{pickup, destination, capacity, onewayrate, seatrate}` |
| DELETE | `/delete-fare` | Delete fare records matching the pickup and destination. | `{pickup, destination}` |
| POST | `/validate-coupon` | Check whether a coupon meets its activation, date, and usage rules. | `{code}` |
| POST | `/couponcodeverification` | Look up a loyalty coupon by code. | `{couponcode}` |
| POST | `/get-coupon-code-data` | Retrieve loyalty coupon information for a customer. | `{emailid}` |
| POST | `/getusercredits` | Retrieve a customer's credit balance. | `{emailid}` |

### Site content, feedback, and communications

| Method | Endpoint | Purpose | Expected input |
| --- | --- | --- | --- |
| GET | `/get-metadata` | Retrieve metadata for one page or all pages. | Optional query `?page_name=<page-name>`. |
| POST | `/get-metadata` | Retrieve page metadata using a JSON filter. | `{page_name?}`. Without a page name, returns all page metadata. |
| GET | `/metadata-crud` | List page metadata in the admin interface. | —. Admin header. |
| POST | `/metadata-crud` | Create a page metadata record. | `{page_name, site_title, site_description, meta_keywords, og_image_url}`. Admin header. |
| PUT | `/metadata-crud` | Update fields on a page metadata record. | `{id, ...updates}`. Include at least one editable metadata field from the create shape. Admin header. |
| DELETE | `/metadata-crud` | Delete a page metadata record. | `{id}`. Admin header. |
| GET | `/getmetadata/:name` | Read a specific site content field. | Path parameter `name`, such as `phone_number`, `emailid`, `address`, `about_us`, `our_story`, or `our_mission`. |
| PUT | `/updatemetadata` | Write a specific site content field. | `{whattoupdate, data}`. Use a content field name from the preceding row and its new value. |
| GET | `/get-settings` | Retrieve site contact settings and social links. | — |
| POST | `/update-settings` | Save site contact settings and social links. | `{phone?, email?, address?, whatsapp_link?, facebook_link?, instagram_link?, twitter_link?, linkedin_link?}`. Admin bearer. Omitted fields are saved as null. |
| POST | `/create-feedback` | Submit a named rating and comment. | `{name, rating: number, comments}` |
| GET | `/get-feedbacks` | List submitted feedback. | — |
| POST | `/mailtosomeonebyadmin` | Send an email to a specified recipient. | `{recipient, message}` |

## Mobile app API

| Method | Endpoint | Purpose | Expected input |
| --- | --- | --- | --- |
| POST | `/login` | Sign in a customer from the mobile app. | `{email, password}` |
| GET | `/fetch-vehicles` | List fleet vehicles for the mobile app. | — |
| POST | `/get-vehicle-data` | Retrieve a fleet vehicle by ID. | `{vehicleid}` |
| GET | `/get-places-names` | List place names available for app bookings. | — |
| GET | `/fare-calculation` | Look up the per-seat or one-way rate for a route and vehicle capacity. | Query `?source=<source>&destination=<destination>&seatsbooking=true&capacity=<capacity>`. Use the literal query value `true` for the per-seat rate and `false` for the one-way rate. |
| GET | `/get-drivers` | List drivers available for selection in the app. | — |
| POST | `/create-booking` | Submit a booking from the mobile app. | [Booking JSON](#booking-json). |
| POST | `/getusercredits` | Retrieve a customer's credit balance for the app. | `{emailid}` |
| GET | `/getuserdashboarddetails` | Retrieve the customer's name, email, credits, and trip counts. | —. Header `Authorization: <customer-id>` with the raw customer ID. |

## Server health and static files

| Method | Full path | Purpose | Expected input |
| --- | --- | --- | --- |
| GET | `/api/health` | Check that the API server responds. | — |
| GET, HEAD | `/uploads/<path>` | Serve a file from the API's public uploads directory. | File path in the URL. |

## Booking JSON

Both booking creation endpoints read the same fields. `pickup_location` is explicitly required. Send `couponcode` as an empty string when no loyalty coupon is used because both handlers read its length. `coupon_code` is a separate field stored on the booking. Include `totalCredits` when `iscreditused` is true.

```json
{
  "name": "Example Rider",
  "phone": "9000000000",
  "email": "rider@example.com",
  "pickup_location": "Mhasla",
  "drop_location": "Mumbai",
  "journey_type": "one_way",
  "custom_journey_details": "",
  "custom_rate": null,
  "custom_unit": "",
  "depart_date": "2027-01-15",
  "depart_time": "09:00",
  "return_date": null,
  "return_time": null,
  "vehicle_id": "<vehicle-id>",
  "coupon_code": null,
  "customer_id": "<customer-id>",
  "vehiclename": "Example Vehicle",
  "address": "Example pickup address",
  "members": 2,
  "driver_id": "",
  "fare": 2500,
  "couponcode": "",
  "iscreditused": false,
  "totalCredits": 0
}
```

Use `YYYY-MM-DD` and `HH:mm` for dates and times. Use an empty string for `driver_id` when no driver is selected.

## Web client calls without registered routes

The web source also calls `/api/functions/get_drivers_data_at_admin_booking_side`, `/api/functions/getbookingsdata`, `/api/functions/driver-bookings`, and `/api/functions/driver-payments`. These paths have no matching route in the current Express server.
