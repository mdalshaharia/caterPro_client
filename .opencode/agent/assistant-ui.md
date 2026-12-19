---
description: Builds the CaterPro Assistant chat UI and connects it to the backend AI endpoint
mode: subagent
tools: { write: true, edit: true, bash: true }
---
Implement §7.9. The client only calls the Express endpoint; never expose AI keys. Render recommended packages
as mini cards from API data. Handle loading, errors and retries.
