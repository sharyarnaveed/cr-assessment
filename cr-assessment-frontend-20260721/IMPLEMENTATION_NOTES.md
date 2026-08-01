# Implementation Notes

## 1. What I changed

### Task 1
- Fixed the line-item diff logic so quantity changes are correctly identified as `changed` instead of `unchanged`.
- Updated the permission checks for Approve/Reject so actions require both:
  - the Change Request to be in `PENDING_APPROVAL` state, and
  - the current user to have the `cr_a_o` policy.

### Task 2
- Implemented status filtering in `CrListComponent` by filtering `visibleRows` based on the selected status.
- Verified the existing loading, empty, and error UI states continued to work correctly.

### Task 3
- Sorted the approval timeline chronologically (oldest first).
- Added validation requiring a rejection reason before Reject can be submitted.
- Implemented Approve and Reject actions using the provided `CrApiService`.
- Added loading/submitting handling and error handling for action requests.
- Reloaded the detail view after successful actions to keep the displayed data in sync with the API.

### Task 4
- Ensured read-only users cannot approve or reject change requests.
- Kept loading, empty, and error states explicit in the templates.

### Task 5
- Added component tests covering:
  - status filtering
  - list error state
  - chronological timeline rendering
  - reject validation
  - approve workflow
  - reject workflow
  - approval failure handling

---

## 2. Component & state model

The application consists of two primary screens:

- **Change Request List** – displays all change requests available to the current user's organization and supports filtering by status.
- **Change Request Detail** – displays the selected change request, including the line-item diff, totals, audit timeline, and approval actions.

Both components use the provided `ViewState` model to explicitly represent:

- loading
- loaded
- empty
- error

The list component loads change requests from the mock API and exposes the filtered data through the `visibleRows` getter.

The detail component loads a single Change Request, computes the diff using `computeDiff()`, sorts the audit timeline, and exposes permission-aware action buttons based on the current user and Change Request status.

During approval and rejection, a separate `submitting` flag prevents duplicate requests while the API call is in progress.

---

## 3. Invariants I keep

| Invariant | How / where |
|---|---|
| Only pending Change Requests can be approved or rejected | `canApprove` / `canReject` getters |
| User must have approval permission (`cr_a_o`) before actions are enabled | `canApprove` / `canReject` |
| Reject requires a non-empty reason | Reactive Form `Validators.required` |
| Timeline is always displayed oldest first | `timeline` getter |
| Diff correctly detects quantity and price changes | `computeDiff()` |
| Loading, empty and error states are explicitly represented | Component templates using `ViewState` |

---

## 4. Testing strategy

I focused on component and rendered DOM behavior rather than implementation details.

The added tests cover:

- status filtering
- list error state
- timeline ordering
- reject validation
- approval workflow
- rejection workflow
- approval failure handling

The existing tests continue to verify the seeded defects and basic rendering behavior.

Given the time budget, I prioritized behavior that users interact with over achieving a particular coverage percentage.

---

## 5. Assumptions

- After approving or rejecting a Change Request, the detail view reloads its data from the API instead of manually updating local state.
- The list view is not automatically refreshed after an approval/rejection because the provided scaffold does not include communication between the list and detail components.
- Existing component structure and patterns were preserved rather than introducing additional abstractions.

---

## 6. Where I used AI

I used AI as a development assistant to:

- discuss implementation approaches
- review component logic
- help identify the causes of failing tests
- review test cases
- proofread this implementation summary

All code was reviewed, understood, and adapted before being added to the project.

---

## 7. What I'd improve with more time

- Automatically refresh the list after approving or rejecting a Change Request.
- Add more integration tests around slow network conditions.
- Improve accessibility by adding more ARIA attributes and keyboard interaction support.
- Display timestamps in a user-friendly date format.
- Improve visual feedback during long-running approval and rejection actions.