# Marketing Strategy Session reminders: supported route

## Findings (verified this turn)
- No backend function consumes HighLevel appointment events. Nothing references AppointmentCreate/Update or calendar webhooks; `barber-launch-booking-bridge` is an unrelated booking-link finder.
- No approved app-email path exists: no email domain is configured for this project and no app-email templates or send function exist.
- Scheduled jobs exist (overdue SMS reminders, credential checks), but they run at coarse intervals. There is no per-appointment minute scheduler, and none should be invented for a one-minute-before send.
- HighLevel already owns this calendar (0NUwxgC6QeUBEr2Muwbo, location JVBUuL3dVwZahuGay9T1), its booking timezone, reschedule/cancel state and the existing Google invite.

## Recommended route: HighLevel native workflow owns all timing
Building this in Lovable would need a new verified webhook, email domain, queue and minute scheduler. That is the parallel comms stack Chris ruled out. HighLevel already has all the data and handles reschedules and cancellations natively.

Workflow built in HighLevel (location JVBUuL3dVwZahuGay9T1), dedicated to this one calendar:
1. Trigger: Appointment Status = Booked/Confirmed, filtered to calendar 0NUwxgC6QeUBEr2Muwbo only.
2. Confirmation email right away, using appointment merge fields: title, start date, start time, and timezone (contact/booking timezone).
3. Wait until the appointment start time minus the offset, then send an email. Use one step each for same-day (for example 8:00 a.m. in the booking timezone), 1 hour before, and 1 minute before. Turn on "skip if the time has already passed".
4. Turn on the HighLevel settings that remove the contact from the workflow on cancel and re-run it on reschedule. That way only the new time gets reminders, with no duplicates.
5. Leave the calendar's Google Calendar invite settings and all other workflows unchanged.

Lovable's role: only the member flow that already exists (the earned-only booking link, commit 940b170b). It is published through Lovable when Chris approves. No Lovable code changes for reminders.

## Prerequisites (for Chris or a HighLevel admin)
- HighLevel workflow editor access in location JVBUuL3dVwZahuGay9T1 and a verified HighLevel sending domain/email for that location.
- Confirm the timezone merge field shows the attendee's booking timezone. Pacific business hours already come from the calendar's availability.
- Book one internal test appointment in HighLevel (not done in this turn) to check the merge fields, the skip-elapsed behavior, and reschedule/cancel cleanup.
- Publish the member booking-link change through Lovable when approved.

## Alternative (not recommended)
A Lovable-owned version would need, in order: an owned email domain set up and verified in Lovable, the app-email setup, a signed HighLevel appointment webhook stored per location, a reminders table keyed by appointment ID with cancel/reschedule handling, and a dispatcher that runs every minute. This duplicates what HighLevel already does, so it is only worth doing if Chris explicitly wants it.

## Out of scope this turn
No code, workflow, email, booking, deploy or publish actions.
