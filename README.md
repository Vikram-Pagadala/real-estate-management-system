# EstateTrail — Real Estate Management System

![EstateTrail logo](logo.svg)

A responsive, standalone portfolio demo for organizing real estate client and property sample records. No real client identities, contact details, messages, listings, transactions, agency services, financial advice, or actual appointments are involved. The locations, property labels, prices and interactions are illustrative.



The welcome dashboard includes pipeline counts, available properties by type and due/overdue/upcoming follow-up counts from current sample records. Use GitHub Discussions to share feature suggestions or contribution ideas.

## Explore the site

The first-visit walkthrough navigates to the actual working sections. Select **Explore guide** in the header anytime to reopen it, or read the [feature guide](GUIDE.md) for a step-by-step tour. The walkthrough does not modify workspace records.

## Run locally

Open `index.html` in a browser or run `python3 -m http.server 8000`, then visit http://localhost:8000/. No dependencies, external assets, backend or API keys.

## Ten working workflows

1. **Client registry:** create and edit sample clients, delete clients and related contact/visit/feedback records after confirmation.
2. **Contact timeline:** record one of several predefined sample interaction types and a past/current date.
3. **Requirements:** record desired property type, synthetic location, maximum budget, minimum bedrooms and preferred amenities.
4. **Property inventory:** add sample property records, filter by type/status and toggle availability.
5. **Property matches:** exclude unavailable properties, apply type/location/price/bedroom hard filters, and rank eligible properties by the percentage of requested amenities matched (100% if none requested).
6. **Site visits:** schedule a sample date/time and prevent exact-time conflicts for the client or property, then record attended/missed/cancelled statuses. Attendance requires the visit date to have arrived. Closed clients and unavailable properties cannot be scheduled for new visits.
7. **Feedback:** record liked/disliked property preferences using predefined reasons.
8. **Pipeline:** view and move demo leads between New, Qualified, Viewing, Evaluating, On hold and Closed. Closed denotes an archived workflow only.
9. **Follow-ups:** assign or clear dates and filter overdue, due-today or upcoming tasks. Closed clients are excluded.
10. **Reports:** view stage-filtered aggregates, download a local CSV, and inspect the operation history.

The workspace supports local browser persistence and reset. Client and property labels are system-generated, and all text inputs are restricted to dates/numeric requirements or fixed option lists. It does not collect personal data or contact real people.

```mermaid
flowchart LR
  L[Demo client + requirements] --> M[Rule-based match]
  I[Sample inventory] --> M
  M --> V[Simulated site visit]
  V --> F[Feedback]
  F --> P[Pipeline]
  P --> R[Follow-up and report]
  L --> C[Contact timeline]
  C --> P
  R --> S[(Browser storage)]
```

## GitHub Pages

Settings → Pages → Deploy from a branch → main → / (root). No build step is required. Asset URLs are relative, and `.nojekyll` supports static hosting.

## Verification

Run `node --test test.js tour.test.cjs entrypoint.test.cjs` (Node.js 20+), `node --check model.js` and `node --check app.js`. CI runs the tests and syntax checks on Node 20 and 22.

## Limitations

This is not a production real estate CRM or licensed agency, and provides no finance, valuation or legal advice. Data exists only within the current browser; clearing site storage loses it, and concurrent tabs may overwrite state. No authentication, authorization, multi-user synchronization, server database, map/address services, actual property listings, payment, offers or document management. Matching is a deterministic fit score for educational purposes, not a predictive model. Visit conflicts only check identical date/time slots; no duration, travel or agent scheduling assumptions. Existing appointments are retained for manual demo review after property status or client stage changes. Reminders show dates in the dashboard but do not send notifications. CSV includes only synthetic data.

## Community

Share feature ideas, questions and feedback via [GitHub Discussions](https://github.com/Vikram-Pagadala/real-estate-management-system/discussions), and use [Issues](https://github.com/Vikram-Pagadala/real-estate-management-system/issues) for reproducible bugs. Accessibility enhancements, richer matching explanations, CSV improvements, and additional sample workflows are welcome. Discuss substantial changes first.

Read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md). MIT license: [LICENSE](LICENSE).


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


## Interaction and accessibility

Short press feedback, disclosure transitions and success/error feedback use one motion language in light and dark mode. Successful record changes use a small check reveal; informational and failed actions remain distinct. Reduced-motion preferences disable these effects. Native scrolling and keyboard workflows are preserved. No new library or backend is required.

Property amounts are in INR lakh (₹1 lakh = ₹1,00,000); the browser CSV labels budget as `budget_inr_lakh`. Model-level `budget` remains the same numeric lakh value for compatibility.

### Reports & exports
Open **Reports & exports** (or the existing Reports section), select the relevant register and filter by its stored date or month where available. Download CSV or choose **Print / Save as PDF** to open the native browser print dialog. Report totals use the matching local sample records; INR amounts preserve their original units. Export files do not include login details. Avoid using real personal information in this sample workspace.
