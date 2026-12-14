---
name: sn-modules
description: Starting maps of ServiceNow modules (HRSD, ITSM, CSM, SPM, IRM/GRC, FSM, CMDB, HAM/SAM) - plugins, core tables and their parents, lifecycles and states, workspaces, and typical page ideas per persona. Use at the start of any module-specific task, before confirming the details on the instance.
disable-model-invocation: true
---

# ServiceNow modules

Each reference is a starting map, not the truth. Releases, plugins and customisations change tables, fields and states. **Confirm every table and field in the instance's dictionary and every plugin in its plugin list before you use them.**

| Module | Map (in `references`) | Typical personas |
|-|-|-|
| HR Service Delivery | hrsd | HR agent, HR manager, hiring manager, employee / new hire |
| IT Service Management | itsm | Service desk agent, major incident manager, change manager, problem manager |
| Customer Service Management | csm | Customer service agent, CSM manager, account manager |
| Strategic Portfolio Management | spm | Project manager, portfolio manager, demand manager, scrum team |
| Integrated Risk Management (GRC) | irm | Risk manager, compliance analyst, control owner, auditor |
| Field Service Management | fsm | Dispatcher, field technician, FSM manager |
| CMDB | cmdb | Configuration manager, service owner |
| Hardware and Software Asset Management | ham-sam | Asset manager, software asset manager |

Modules missing here (SecOps, ITOM, WSD, LSD, and others): read the instance's plugin list and dictionary first, and keep what you find in the project's own notes.
