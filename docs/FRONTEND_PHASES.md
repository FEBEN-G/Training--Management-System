# DBH Training Hub — frontend phases

All 33 screens are built in the frontend (mock data). Phases decide what is *shipped first* once the backend exists.

Design rules: mobile first (390 px, 44 px touch targets, bottom navigation for trainees and admins), then tablet (768 px) and desktop (1280 px: top bar for trainees, sidebar for admins). Colours come from the DBH logo and live in `app/globals.css`.

## Release 1 — Core and pilot (26 screens)

| Area | Screens / features |
| --- | --- |
| Public | P1 Sign in, P2 Create account, P3 Forgot password, P4 Reset password, P5 Verify email, P7 Public training page + share tools, P8 Home page |
| Trainee | T1 Catalog (search, filter), T2 Individual registration + receipt upload, T4 My registrations (status, fix message), T5 Fix and resubmit, T6 Training page (schedule, trainers), T9 Profile + password + data request |
| Admin | A1 Dashboard, A2 Review queue, A3 Review and decision (3 decisions, reason, flags), A4 Register on behalf, A5 Trainees, A6 Trainee detail, A8 Trainings, A9 Training form tabs: Details, Registration form builder, Schedule, Share; A10 Trainers, A11 Attendance and grades, A14 Message outbox, A15 Audit log, A16 Settings |
| Cross-cutting | Search + filters + pagination on every list, status badges, ETB and +251 formats, toasts, empty/loading/error states, language switch shell |

## Release 2 — Scale and delivery (5 screens + tabs)

| Area | Screens / features |
| --- | --- |
| Public | P6 Verify certificate |
| Trainee | T3 Group registration (participants table, CSV upload, group discount), T7 My certificates; group contact view of participants |
| Admin | A7 Duplicates and merge, A12 Certificates (completion rule, issue, revoke); A9 tabs Materials, Certificate rule, Reminders; group mode of A3; SMS in outbox; source-channel analytics; cancel a pending registration |

## Release 3 — Quality and reach (2 screens + tabs)

| Area | Screens / features |
| --- | --- |
| Trainee | T8 Feedback survey |
| Admin | A13 Feedback results, A9 tab Survey; weekly summary setting |
| Cross-cutting | Full Amharic interface (draft strings included, needs professional proofreading), conditional form fields |

## Later (not built)

Payment gateway, invoices and official receipts, refunds and installments, waiting list, instructor/finance roles, assessments, Telegram reminders.
