# Hackathon calendar workbook

Update `hackathons.xlsx` to change the calendar entries; the calendar reads the workbook on the server and does not need a frontend edit.

Use the first worksheet with these column headers:

| Column | Required | Accepted values |
| --- | --- | --- |
| Title | Yes | Event name |
| Organiser | No | Defaults to “Organiser TBA” |
| Deadline | Yes | Excel date, `YYYY-MM-DD`, or `DD/MM/YYYY` |
| Type | Yes | Online, Offline, or Hybrid |
| Link | Yes | Registration URL beginning with `http://` or `https://` |
| Prize Pool | No | Free text |

Rows missing required values, with invalid dates or links, or with unsupported modes are skipped. Repeated title/deadline/link rows are returned once.
