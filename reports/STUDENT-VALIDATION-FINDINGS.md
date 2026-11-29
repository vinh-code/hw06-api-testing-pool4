# Student validation findings

Ten student-provided cases were added to the Newman suite. Five passed and five failed on original EShop. All ten passed on the CI reference build.

| Case | Input condition | Expected | Original observed |
|---|---|---|---|
| A-H02 | Explicit null display name | 4xx and retained profile | HTTP 200. Read-back differed from the seeded profile snapshot. |
| A-H03 | Explicit null shipping address | 4xx and retained profile | HTTP 200. Read-back differed from the seeded profile snapshot. |
| C-H02 | Fractional usage count | 4xx | HTTP 200. |
| C-H03 | Nonexistent day in an otherwise well-formed calendar date | 4xx | HTTP 200. |
| C-H04 | Explicit null usage count | 4xx | HTTP 200. |

The null profile cases apply the string types illustrated in API 2.2. The coupon cases apply a calendar date and integer-count validation oracle for the fields described by FR-17. These results are reported separately from the five previously published issue groups. [Original Newman HTML](runs/full/newman.html) · [Original case-level JSON](runs/full/summary.json)
