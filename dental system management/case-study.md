---
title: What a year of daily use found in a dental lab's app
summary: I built a work-order and billing app for a dental lab in 2025. This is what broke once the lab had used it every day for a year, and how each problem was fixed.
slug: dental-lab
---

## The lab before the app

The lab makes dental work to order for dentists. Before the app, staff wrote every order in a notebook: the date, the doctor, the patient, the product and its shade, a serial number, and the trial dates when a case needed a fitting first. When the work was finished, someone typed a bill into Excel from the notebook. The owner added the price, printed the bill and sent it to the doctor with the product.

The owner asked for four things when we first talked:

- Two logins, one for staff and one for him.
- Prices that only he enters. Staff create the bill, and he prices it afterwards.
- A list of work that has passed the date staff expected to finish it.
- Bills he can search by date, with a count of how many were made each day.

## What I built

I wrote the first version by hand between July and October 2025, and used GitHub Copilot when I was stuck on an error.

Staff record an order when it arrives, including which teeth it is for on a tooth chart. When the work is done they add the completion date and open a bill. The owner enters the amount and prints the invoice. Staff can print a slip for the bench, and that slip carries no amount. An order past its expected date is marked overdue. One with no expected date is marked after seven days.

The problems below all appeared in 2026, after the lab had used the app for about a year. Codex wrote those fixes from my prompts. My part was to report what was failing and to decide what to do about it.

> **Evidence:** the [commit history](https://github.com/kayas881/Dental-system-management/commits/main) starts on 8 July 2025. The two core tables are in [dental_lab_schema.sql](https://github.com/kayas881/Dental-system-management/blob/main/supabase/sql/schema/dental_lab_schema.sql), and the overdue rule is in [WorkOrdersTable.js](https://github.com/kayas881/Dental-system-management/blob/main/src/components/WorkOrdersTable.js).

## The total that stopped at 1,000

Supabase returns at most 1,000 rows for a single request. In September 2025 I changed three functions to ask for 1,000 rows at a time until a short page came back, so the lists would keep growing with the lab's records.

In August 2026 the dashboard's order total was wrong. It was counting the rows the browser had received, and another function was still making a single request, so it never saw more than the first 1,000 orders. The fix was the same loop in that function.

It was the same bug twice. I had fixed the limit in three places instead of in one shared helper, so nothing protected the next function that read the table.

> **Evidence:** [5a3a1c7](https://github.com/kayas881/Dental-system-management/commit/5a3a1c7), 15 September 2025, adds the loop to three functions. [141d254](https://github.com/kayas881/Dental-system-management/commit/141d254), 10 August 2026, adds it to `getWorkOrdersWithBatchInfo`.

## The fix that used up the data allowance

Fetching every row solved the count and created the next problem. Each visit to a dashboard now downloaded the complete work-order and bill tables, only to count them in the browser. The project runs on Supabase's free plan, which limits how much data it can send in a month. As the tables grew, the lab used that allowance up, and when it ran out nobody could sign in.

Two changes in October 2026 cut the traffic. The dashboards stopped downloading rows and now call two database functions that return the totals. The work-orders screen had been asking for each order's billing status one order at a time. It now asks for all of them in two requests.

It ran out again in December. The work-orders screen was still downloading the full list on every visit. I asked for search and paging to run in the database, so the screen receives one page of orders at a time and search still reaches the oldest order. That change is not in the public repository, so I cannot link to it here.

The December outage also forced a decision. The allowance resets each month, and the lab needed the site back before then. I had moved the database to a second Supabase account during the earlier outage, so the older project was out of date. I chose to take a fresh backup, restore it into the older project, and check the restored data before switching the site over. Pointing the site straight at the older database would have been faster, and it would have dropped the newest orders.

> **Evidence:** [da1c576](https://github.com/kayas881/Dental-system-management/commit/da1c576) replaces the downloads with two summary functions, and [c3c2a78](https://github.com/kayas881/Dental-system-management/commit/c3c2a78) batches the billing-status requests. Both are from 6 October 2026.

## Android printed the app instead of the bill

Bills are also printed from Android phones. On Android Chrome the print preview showed the whole app page instead of the bill. There were three attempts on 10 August 2026:

1. Stop closing the print view automatically. Android fires the "finished printing" event at once, which removed the preview before anyone could use it. A close button replaced the event.
2. Print the bill from a hidden frame. That isolates the bill, but some phones answered "Failed to generate preview".
3. Open the bill as its own document in a new tab and print from there. The print dialog has nothing else to draw. If the browser blocks the new tab, the code falls back to the frame.

The third version is the one that stayed in the code.

> **Evidence:** [8782383](https://github.com/kayas881/Dental-system-management/commit/8782383), [cee6909](https://github.com/kayas881/Dental-system-management/commit/cee6909) and [2aba351](https://github.com/kayas881/Dental-system-management/commit/2aba351), in that order. The reason for each is written as a comment in [BillPrintUtils.js](https://github.com/kayas881/Dental-system-management/blob/main/src/components/bills/BillPrintUtils.js).

## What I would do differently

- Write the page-by-page loop once, as a helper every query goes through. The second count bug was the first one, in a function I had missed.
- Count in the database from the start. Downloading rows to count them worked with a few hundred orders and failed with a year of them.
- Before handover, load more rows than the request limit and measure how much data an ordinary staff session transfers.
- Keep the SQL for the two summary functions in the repository. The app calls them, but their definitions are not in the tracked files, so the repository alone cannot rebuild the database.
- Test printing on the lab's own Android phones before calling printing finished.

## Where it stands

The lab uses the app every day, and the project now belongs to the client. [[dental-lab-management|The project page]] has the video, the screenshots and the stack.
