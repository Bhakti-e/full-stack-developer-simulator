# Service Desk API — v1.0
Base path: /api. JSON. All ticket responses use {id,title,description,priority,status}. ID integer; status Open or Resolved; priority Normal or High.

| Method | Path | Request | Response |
|---|---|---|---|
| GET | /api/health | None | 200 {"ok":true} |
| POST | /api/tickets | {"title":"Printer outage","description":"Third-floor printer offline","priority":"High"} | 201 ticket; 400 error for invalid fields |
| GET | /api/tickets | optional ?status=Open or ?status=Resolved | 200 array of tickets |
| PATCH | /api/tickets/{id} | {"status":"Resolved"} | 200 ticket; 400 invalid status; 404 missing record |

Trim strings; title 1–100 and description 1–500 chars. Reject unsupported priorities. Use parameterized statements. In browser lab, implement async handle(req,db) returning {status,body}; req has method,path,query,body. db.all(sql,params) returns array, db.run(sql,params) returns {changes}. Browser preview fetch('/api/...') bridges requests to the worker. It is not a networked backend. External stacks must expose genuine HTTP endpoints with the same contract.
