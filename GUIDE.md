# Explore EstateTrail

Open the site: a first-visit walkthrough introduces each core view. **Next** or **Back** navigates to and highlights the actual section, without modifying workspace records. The walkthrough is non-modal, so you can try controls while it remains open. **Close**, **Skip tour** or **Finish** dismisses it for this browser; **Explore guide** in the header reopens it. Only a local dismissal preference is saved; no personal information is collected.


The welcome dashboard includes pipeline counts, available properties by type and due/overdue/upcoming follow-up counts from current sample records. Use GitHub Discussions to share feature suggestions or contribution ideas.

## 1. Welcome to EstateTrail

Start with the dashboard and ten workflows. The workspace uses sample clients, properties and rates; no real appointments, transactions or external messaging occur. The tour never changes records.

## 2. Client requirements

Add a demo client with property type, location, maximum budget, bedrooms and amenity preferences. Edit or remove sample clients in the adjacent register.

## 3. Contact and follow-up

Log a predefined sample contact interaction for a selected client. Set or clear a follow-up date in Follow-ups to see due, overdue and upcoming tasks. No calls or messages are sent.

## 4. Property inventory

Add a sample property or filter inventory by type and availability. Change a property status using its selector to keep matching up to date.

## 5. Rule-based matching

Choose a sample client. Eligible available properties satisfy type, location, budget and minimum bedrooms, then rank by amenity match percentage.

## 6. Visits and feedback

Schedule a sample client/property visit, avoiding exact-time conflicts. Update attendance after the day arrives; review Feedback to record liked/disliked preferences and predefined reasons.

## 7. Lead pipeline and reminders

Change a client’s stage using its selector. Follow-ups shows dates to review; closed leads are excluded. No stage represents a completed real transaction.

## 8. Reports and local reset

Filter by stage, download the generated CSV and expand activity history. Use Reset demo to restore the sample workspace.

## Data and safety

The workspace runs locally in the browser using sample records. It is an educational portfolio project, not a production system. Reset restores the sample workspace and leaves the separate walkthrough preference intact. Read [README.md](README.md) for domain-specific limitations.


## Workspace access and appointments

The home page uses a shared public sample account: `admin@estatetrail.com` / `Admin#9999`. This is a browser-local interface, **not authentication**. No sensitive or personal information should be entered. Open the workspace to see responsive dashboards, workflow shortcuts and the appointment calendar. Choose a service, location, future date and time; duplicate scheduled slots at the same location are rejected. The map illustrates sample zones and selecting a zone fills the appointment location. Complete eligible appointments or cancel pending ones. Records remain in local browser storage; no provider is contacted. Sign out returns to the home page; Reset restores the sample records and calendar. Maps are schematic, not navigable addresses.

## Communication drafts / WhatsApp

Choose **WhatsApp drafts** near the top of the local workspace. The page suggests a generic message purpose based on the current workflow. Select a template, review, then choose **Open WhatsApp** to open the unedited template in WhatsApp and select a recipient yourself. Edit and copy a draft locally; edited drafts never enter the WhatsApp URL. No recipient is preset. Messages are not sent automatically, no API or webhook is used, and no record is accessed by the draft feature. Never enter personal, medical, employee, student, financial, account, or other sensitive information. The chosen fixed template is handed to WhatsApp only on your explicit click.

## Staff & payroll

Open the sample workspace and choose **Staff & payroll** near the top of the workspace.

1. **Employees:** add or edit sample staff labels, roles, and hourly rates (integer paise).
2. **Leave:** request inclusive dates, then approve or decline. Resolve conflicting shifts before approval.
3. **Shifts:** select an employee, date and same-day start/end; overlapping shifts and approved leave are rejected.
4. **Payroll:** choose a date range and calculate illustrative gross pay from scheduled minutes and the current sample hourly rate, rounded per employee. This is not attendance verification, statutory payroll, a payslip, a shared HR database, or an actual payment.

The workforce area is browser-local and separate from other record models, including existing staff or payroll records. Use fictional labels and amounts; do not enter real employee information. Reset only workforce sample records from the staff workspace. For a dedicated payroll workflow, explore [PayLedger](https://vikram-pagadala.github.io/payroll-management-system/). Send feature ideas through this project's GitHub Discussions.
