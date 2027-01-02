# Signed-in web API routes and React callers

Handler paths are relative to app/api. React caller paths are relative to app/src.
Roles describe the React callers, not permissions enforced by Express.
The Authenticate column records whether the route currently uses the shared JWT middleware.

| Method | Endpoint | Handler file | React caller and route role | Authenticate |
| --- | --- | --- | --- | --- |
| POST | /api/functions/create-booking | ./functions/create-booking.js | pages/AdminCreateBooking.tsx - Admin (/createbookingadmin)<br>pages/superuserCreateBooking.tsx - Superuser (/superuser/createbookingsuperuser)<br>components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Pending |
| ALL | /api/functions/create-booking | ./functions/create-booking.js | pages/AdminCreateBooking.tsx - Admin (/createbookingadmin)<br>pages/superuserCreateBooking.tsx - Superuser (/superuser/createbookingsuperuser)<br>components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Pending |
| ALL | /api/functions/get-bookings | ./functions/get-bookings.js | pages/AdminBookings.tsx - Admin (/admin/bookings) | Pending |
| ALL | /api/functions/get-customer-bookings | ./functions/get-customer-bookings.js | pages/Profile.tsx - Customer (/profile) | Attached |
| ALL | /api/functions/update-booking | ./functions/update-booking.js | pages/AdminBookings.tsx - Admin (/admin/bookings)<br>pages/Superuser_booking.tsx - Superuser (/superuser/bookings) | Pending |
| ALL | /api/functions/update-profile | ./functions/update-profile.js | pages/CompleteProfile.tsx - Customer (/complete-profile) | Attached |
| ALL | /api/functions/update-settings | ./functions/update-settings.js | pages/AdminSettings.tsx - Admin (/admin/settings) | Pending |
| ALL | /api/functions/create-driver | ./functions/create-driver.js | pages/Add_driver.tsx - Admin (/admin/adddriver) | Pending |
| ALL | /api/functions/create-superuser | ./functions/create-superuser.js | pages/Add_superuser.tsx - Admin (/admin/addsuperuser) | Pending |
| ALL | /api/functions/getvehiclesnamebyid | ./functions/getvehiclenamebyid.js | components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Attached |
| ALL | /api/functions/showdrivers | ./functions/Show-drivers.js | pages/Drivers_showing.tsx - Admin (/admin/showdrivers) | Pending |
| ALL | /api/functions/driverdeletion | ./functions/driver-deletion.js | pages/Drivers_showing.tsx - Admin (/admin/showdrivers) | Pending |
| ALL | /api/functions/updatebookingstatus | ./functions/booking-status-update.js | pages/AdminBookings.tsx - Admin (/admin/bookings)<br>pages/Superuser_booking.tsx - Superuser (/superuser/bookings)<br>pages/vehicle-dashboard.tsx - Vehicle (/vehicle-dashboard) | Pending |
| ALL | /api/functions/superuser_booking_details | ./functions/Superuser_booking_getiting.js | pages/Superuser_booking.tsx - Superuser (/superuser/bookings) | Pending |
| ALL | /api/functions/checkphonenumberofcustomer | ./functions/verify_that_user_have_phonenumber.js | components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Pending |
| ALL | /api/functions/addphonenumber | ./functions/add-user-phonenumber.js | components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Pending |
| ALL | /api/functions/phonenumbercodegenerator | ./functions/phonenumbercodegenerator.js | components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Pending |
| ALL | /api/functions/phone-number-verification | ./functions/phone-number-verification.js | components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Pending |
| ALL | /api/functions/getdriversdetailforbookingmodule | ./functions/Drivers_details_for_booking.js | pages/AdminBookings.tsx - Admin (/admin/bookings)<br>pages/AdminCreateBooking.tsx - Admin (/createbookingadmin)<br>pages/superuserCreateBooking.tsx - Superuser (/superuser/createbookingsuperuser)<br>components/BookingForm.tsx - Customer (booking form, embedded in public pages)<br>components/ChangeDriverForm.tsx - Admin / Superuser (/admin/bookings, /superuser/bookings) | Attached |
| ALL | /api/functions/fare-calculation | ./functions/Fare_calculation.js | pages/AdminCreateBooking.tsx - Admin (/createbookingadmin)<br>pages/superuserCreateBooking.tsx - Superuser (/superuser/createbookingsuperuser)<br>components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Attached |
| ALL | /api/functions/get-place-name | ./functions/get-places-names.js | pages/AdminCreateBooking.tsx - Admin (/createbookingadmin)<br>pages/superuserCreateBooking.tsx - Superuser (/superuser/createbookingsuperuser)<br>components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Attached |
| ALL | /api/functions/change-driver-for-booking | ./functions/Change-driver.js | components/ChangeDriverForm.tsx - Admin / Superuser (/admin/bookings, /superuser/bookings) | Pending |
| ALL | /api/functions/mailtosomeonebyadmin | ./functions/mailtosomeonebyadmin.js | pages/Mailform.tsx - Admin (/admin/mailsomeone) | Pending |
| ALL | /api/functions/getsuperuserdata | ./functions/get-super-user-data.js | pages/superuserCreateBooking.tsx - Superuser (/superuser/createbookingsuperuser)<br>pages/Superuser_booking.tsx - Superuser (/superuser/bookings) | Attached |
| ALL | /api/functions/editFleetVehicle | ./functions/editFleetVehicle.js | pages/EditFields-fleet.tsx - Admin (/admin/fleet via AdminFleet) | Pending |
| ALL | /api/functions/deleteFleetVehicle | ./functions/deleteVehicle.js | pages/AdminFleet.tsx - Admin (/admin/fleet) | Pending |
| ALL | /api/functions/getusers | ./functions/getUsers.js | pages/UsersInfoFetching.tsx - Admin (/admin/getusers) | Pending |
| GET | /api/functions/get-bookings-without-net-profit-calc | ./functions/get-pending-netcalc-booking-data.js | pages/profitcalcpage.tsx - Admin (/admin/net-profit) | Pending |
| ALL | /api/functions/getusercredits | ./functions/get-credits.js | pages/Profile.tsx - Customer (/profile)<br>components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Attached |
| GET | /api/functions/get-fares-admin | ./functions/CRUD_for_fares.js | pages/Fares-admin.tsx - Admin (/admin/Fares-list) | Pending |
| POST | /api/functions/insert-new-fare | ./functions/CRUD_for_fares.js | pages/Fares-admin.tsx - Admin (/admin/Fares-list) | Pending |
| PUT | /api/functions/update-fare | ./functions/CRUD_for_fares.js | pages/Fares-admin.tsx - Admin (/admin/Fares-list) | Pending |
| DELETE | /api/functions/delete-fare | ./functions/CRUD_for_fares.js | pages/Fares-admin.tsx - Admin (/admin/Fares-list) | Pending |
| POST | /api/functions/netprofitcalculation | ./functions/net-profit-calc.js | pages/profitcalcpage.tsx - Admin (/admin/net-profit) | Pending |
| GET | /api/functions/getmathcingcustomers | ./functions/get-matching-customers.js | pages/AdminCreateBooking.tsx - Admin (/createbookingadmin)<br>pages/superuserCreateBooking.tsx - Superuser (/superuser/createbookingsuperuser) | Pending |
| PUT | /api/functions/updatemetadata | ./functions/add_metadata.js | components/metadata_updation.tsx - Admin (/admin/metadata via AdminMetadataConsole) | Pending |
| ALL | /api/functions/deletesuperuser | ./functions/deletesuperuser.js | pages/Add_superuser.tsx - Admin (/admin/addsuperuser) | Pending |
| GET | /api/functions/get-discounts | ./functions/get_available_discounts.js | pages/Index.tsx - Customer (/) | Attached |
| POST | /api/functions/enroll-in-discount | ./functions/enroll_discount.js | pages/Index.tsx - Customer (/) | Attached |
| POST | /api/functions/create-discount | ./functions/create_discounts.js | pages/CreateDiscount.tsx - Admin (/admin/create-discount) | Pending |
| GET | /api/functions/getuserdiscounts | ./functions/get-discounts-for-user.js | components/BookingForm.tsx - Customer (booking form, embedded in public pages) | Attached |
| GET | /api/functions/get-discounts-for-admin | ./functions/get_discounts_admin_side.js | pages/CreateDiscount.tsx - Admin (/admin/create-discount) | Pending |
| GET | /api/functions/get-user-account-discounts | ./functions/get_user_account_discounts.js | pages/Profile.tsx - Customer (/profile) | Attached |
| GET | /api/functions/get-super-user-data | ./functions/get_permissions_superuser.js | pages/Add_superuser.tsx - Admin (/admin/addsuperuser) | Pending |
| PATCH | /api/functions/superuser-permissions | ./functions/get_permissions_superuser.js | pages/Add_superuser.tsx - Admin (/admin/addsuperuser) | Pending |
| GET | /api/functions/get-profits | ./functions/get_profits.js | pages/profits-showing.tsx - Admin (/admin/booking-profits) | Attached |
| POST | /api/functions/add-vehicles | ./functions/add-vehicles.js | pages/Add_vehicles.tsx - Admin (/admin/addvehicle) | Pending |
| ? | /api/functions/getbookingsdata | No route registered in server.js | pages/customers_dashboard.tsx - Customer (component has no App.tsx route) | Unregistered |
| ? | /api/functions/driver-bookings | No route registered in server.js | pages/Driverbookings.tsx - Driver (/driver/bookings) | Unregistered |
| ? | /api/functions/driver-payments | No route registered in server.js | pages/Driverspayments.tsx - Driver (/driver/payments) | Unregistered |
