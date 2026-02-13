# Career Tracker Agent - Architectural Plan

> **Status:** Planning Phase - Awaiting Manual Approval Before Implementation
> **Date:** February 13, 2026
> **SDK:** Claude Agent SDK (Python) — `claude-agent-sdk`

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Architecture Overview](#system-architecture-overview)
3. [Component Deep Dive](#component-deep-dive)
4. [Custom MCP Tools Specification](#custom-mcp-tools-specification)
5. [Skill Definitions (SKILL.md)](#skill-definitions)
6. [LLM-Driven Opportunity Matching](#opportunity-matching)
7. [Polling & Scheduling Architecture](#polling-architecture)
8. [State Management & plan.md Synchronization](#state-management)
9. [Google API Authentication Strategy](#google-api-authentication-strategy)
10. [Data Flow & Sequence Diagrams](#data-flow)
11. [File & Directory Structure](#file-structure)
12. [Dependency Manifest](#dependency-manifest)
13. [Job Search Status](#job-search-status)
14. [Implementation Roadmap](#implementation-roadmap)
15. [Risk Register & Mitigations](#risk-register)

---

## 1. Executive Summary <a id="executive-summary"></a>

This document defines the architecture for a **Career Tracker Agent** — a multi-agent Python system built on the Claude Agent SDK. The system autonomously monitors Gmail and Google Calendar for job-search activity, uses **LLM-driven reasoning** (not hardcoded rules) to match findings to tracked opportunities, and synchronizes state to this `plan.md` file as the single source of truth. Monitoring runs on application launch and every 30 minutes thereafter.

### Core Agents

| Agent | SDK Primitive | Role |
|-------|--------------|------|
| **CareerOrchestratorAgent** | `ClaudeSDKClient` | Primary orchestrator; manages workflow, delegates to sub-agent, updates `plan.md` |
| **CommunicationsSubAgent** | `AgentDefinition` (subagent) | Specialized sub-agent for Gmail and Calendar integrations |

### Core Tools (Custom MCP)

| Tool | Server | Purpose |
|------|--------|---------|
| `gmail_search` | `career-comms` | Query Gmail for job-related threads |
| `gmail_get_message` | `career-comms` | Retrieve full message body and metadata |
| `calendar_list_events` | `career-comms` | List upcoming calendar events matching interview patterns |
| `calendar_get_event` | `career-comms` | Fetch event details (meeting link, attendees, description) |
| `plan_read_section` | `state-manager` | Read a named section from `plan.md` |
| `plan_append_entry` | `state-manager` | Append a structured entry to the Job Search Status table |
| `plan_update_section` | `state-manager` | Replace or update an entire named section in `plan.md` |

### Skills (SKILL.md Files)

| Skill | Location | Purpose |
|-------|----------|---------|
| Gmail Skill | `.claude/skills/gmail-job-monitor/SKILL.md` | LLM guidance for scanning emails and matching to opportunities |
| Calendar Skill | `.claude/skills/calendar-interview-tracker/SKILL.md` | LLM guidance for scanning events and matching to opportunities |

---

## 2. System Architecture Overview <a id="system-architecture-overview"></a>

```
┌─────────────────────────────────────────────────────────────────────┐
│                    CAREER TRACKER AGENT SYSTEM                      │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              CareerOrchestratorAgent                          │  │
│  │              (ClaudeSDKClient)                                │  │
│  │                                                               │  │
│  │  System Prompt:                                               │  │
│  │  "You are a career tracking orchestrator. Delegate            │  │
│  │   communication tasks to the comms-agent. Use the             │  │
│  │   state-manager tools to keep plan.md updated."               │  │
│  │                                                               │  │
│  │  Allowed Tools:                                               │  │
│  │  [Task, Skill, Read, Write, Grep, Glob,                      │  │
│  │   mcp__state-manager__plan_read_section,                      │  │
│  │   mcp__state-manager__plan_append_entry,                      │  │
│  │   mcp__state-manager__plan_update_section]                    │  │
│  └──────────┬────────────────────────────────┬───────────────────┘  │
│             │                                │                      │
│    ┌────────▼────────┐            ┌──────────▼──────────┐          │
│    │  Task Tool       │            │  State Manager MCP  │          │
│    │  (delegates to   │            │  (in-process server)│          │
│    │   sub-agent)     │            │                     │          │
│    └────────┬─────────┘            │  plan_read_section  │          │
│             │                      │  plan_append_entry  │          │
│    ┌────────▼──────────────────┐   │  plan_update_section│          │
│    │ CommunicationsSubAgent   │   └─────────────────────┘          │
│    │ (AgentDefinition)        │                                     │
│    │                          │                                     │
│    │ Tools:                   │                                     │
│    │  mcp__career-comms__*    │                                     │
│    │  Read, Grep              │                                     │
│    │                          │                                     │
│    │ Model: sonnet            │                                     │
│    └────────┬─────────────────┘                                     │
│             │                                                       │
│    ┌────────▼──────────────────┐                                    │
│    │  Career Comms MCP Server │                                    │
│    │  (in-process)            │                                    │
│    │                          │                                    │
│    │  gmail_search            │───► Gmail API (readonly)           │
│    │  gmail_get_message       │───► Gmail API (readonly)           │
│    │  calendar_list_events    │───► Google Calendar API            │
│    │  calendar_get_event      │───► Google Calendar API            │
│    └──────────────────────────┘                                    │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Skills (Filesystem: .claude/skills/)                         │  │
│  │                                                               │  │
│  │  gmail-job-monitor/SKILL.md                                   │  │
│  │    → LLM guidance for email scanning + opportunity matching   │  │
│  │                                                               │  │
│  │  calendar-interview-tracker/SKILL.md                          │  │
│  │    → LLM guidance for event scanning + opportunity matching   │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 3. Component Deep Dive <a id="component-deep-dive"></a>

### 3.1 CareerOrchestratorAgent (Primary)

**SDK Primitive:** `ClaudeSDKClient`

**Rationale for `ClaudeSDKClient` over `query()`:**
- Maintains conversation context across multiple exchanges (polling cycles)
- Supports custom tools via MCP servers
- Supports hooks for logging and auditing
- Enables response-driven flow (react to sub-agent results, then update plan.md)

**Responsibilities:**
1. Initialize and manage the agent lifecycle
2. On launch, read the current Job Search Status table from `plan.md` and run an immediate sweep
3. Every 30 minutes, re-read the Job Search Status table and trigger a new sweep
4. Before each sweep, pass the full opportunity table as context to `CommunicationsSubAgent` via the `Task` tool prompt — the LLM uses this to match emails/events to known opportunities
5. Receive structured results from the sub-agent (with opportunity associations determined by the LLM)
6. Invoke `state-manager` MCP tools to synchronize findings to `plan.md`
7. Maintain a high-level summary of job search status

**Pseudocode (structure only — not for execution):**

```python
# career_orchestrator.py — STRUCTURAL REFERENCE ONLY
import asyncio
from claude_agent_sdk import (
    ClaudeSDKClient,
    ClaudeAgentOptions,
    AgentDefinition,
    AssistantMessage,
    ResultMessage,
    TextBlock,
)

# Import MCP server configurations (defined in tools modules)
from tools.comms_tools import comms_server
from tools.state_tools import state_server

POLL_INTERVAL_SECONDS = 1800  # 30 minutes

async def run_orchestrator():
    options = ClaudeAgentOptions(
        system_prompt=(
            "You are the Career Tracker Orchestrator. Your job is to:\n"
            "1. Read the current 'Job Search Status' table from plan.md.\n"
            "2. Pass the FULL opportunity table to comms-agent so it can\n"
            "   match emails and calendar events to known opportunities.\n"
            "3. Delegate Gmail and Calendar monitoring to comms-agent.\n"
            "4. Use state-manager tools to update plan.md with findings.\n"
            "5. Summarize changes after each monitoring cycle.\n\n"
            "CRITICAL: Before every sweep, you MUST read the Job Search\n"
            "Status section and include it verbatim in your Task prompt\n"
            "to comms-agent. The LLM in comms-agent uses this context to\n"
            "associate emails/events with the correct opportunity. Do NOT\n"
            "hardcode any matching rules — let the LLM decide.\n\n"
            "IMPORTANT: Always delegate external API calls to comms-agent. "
            "Never call career-comms tools directly."
        ),
        permission_mode="acceptEdits",
        cwd=".",  # Project root
        setting_sources=["user", "project"],  # Load Skills from filesystem
        allowed_tools=[
            "Task",                                        # Invoke sub-agents
            "Skill",                                       # Invoke Skills
            "Read", "Grep", "Glob",                        # File access
            "mcp__state-manager__plan_read_section",       # Read plan.md
            "mcp__state-manager__plan_append_entry",       # Append to plan.md
            "mcp__state-manager__plan_update_section",     # Update plan.md
        ],
        agents={
            "comms-agent": AgentDefinition(
                description=(
                    "Communications specialist for monitoring Gmail and "
                    "Google Calendar. Use this agent to scan for job-related "
                    "emails and upcoming interview calendar events. ALWAYS "
                    "include the current Job Search Status table in your "
                    "Task prompt so the agent can match findings to known "
                    "opportunities."
                ),
                prompt=(
                    "You are the Communications Sub-Agent. You have access to "
                    "Gmail and Google Calendar tools.\n\n"
                    "IMPORTANT — OPPORTUNITY MATCHING:\n"
                    "The orchestrator will include the current Job Search Status\n"
                    "table in your task prompt. Use your judgment to determine\n"
                    "which emails and calendar events correspond to which\n"
                    "opportunities. Consider sender domains, company names in\n"
                    "subjects, thread context, attendee emails, and any other\n"
                    "signals. If an email or event matches an existing opportunity,\n"
                    "include the company and position in your output. If it\n"
                    "appears to be a NEW opportunity not yet in the table, flag\n"
                    "it as 'new_opportunity' with your best guess at company\n"
                    "and position.\n\n"
                    "When asked to scan:\n"
                    "1. Use gmail_search to find recent emails.\n"
                    "2. Use gmail_get_message to get details of relevant threads.\n"
                    "3. Use calendar_list_events to find upcoming events.\n"
                    "4. Use calendar_get_event for detailed event metadata.\n\n"
                    "Return a structured JSON summary:\n"
                    "{\n"
                    '  "emails": [{\n'
                    '    "subject", "from", "date", "snippet", "thread_id",\n'
                    '    "matched_company": "Acme Corp" | null,\n'
                    '    "matched_position": "Software Engineer" | null,\n'
                    '    "is_new_opportunity": true | false,\n'
                    '    "classification": "interview_invite|offer|rejection|...",\n'
                    '    "suggested_status_update": "Interview Scheduled" | null,\n'
                    '    "reasoning": "why this email was matched to this opportunity"\n'
                    '  }],\n'
                    '  "events": [{\n'
                    '    "title", "datetime", "meeting_link", "attendees",\n'
                    '    "matched_company": "Acme Corp" | null,\n'
                    '    "matched_position": "Software Engineer" | null,\n'
                    '    "is_new_opportunity": true | false,\n'
                    '    "reasoning": "why this event was matched"\n'
                    '  }],\n'
                    '  "scan_timestamp": "ISO-8601"\n'
                    "}"
                ),
                tools=[
                    "mcp__career-comms__gmail_search",
                    "mcp__career-comms__gmail_get_message",
                    "mcp__career-comms__calendar_list_events",
                    "mcp__career-comms__calendar_get_event",
                    "Read", "Grep",
                ],
                model="sonnet",
            ),
        },
        mcp_servers={
            "career-comms": comms_server,
            "state-manager": state_server,
        },
        max_turns=20,
    )

    async with ClaudeSDKClient(options=options) as client:
        # === INITIAL SWEEP ON LAUNCH ===
        await client.query(
            "Run a full monitoring sweep:\n"
            "1) First, read the 'Job Search Status' section from plan.md.\n"
            "2) Pass the FULL table to comms-agent in your Task prompt.\n"
            "3) Tell comms-agent to scan Gmail and Calendar, matching\n"
            "   findings against the opportunities in the table.\n"
            "4) Update plan.md with the results."
        )

        async for message in client.receive_response():
            if isinstance(message, AssistantMessage):
                for block in message.content:
                    if isinstance(block, TextBlock):
                        print(f"[Orchestrator] {block.text}")
            if isinstance(message, ResultMessage):
                print(f"[Sweep Done] Cost: ${message.total_cost_usd:.4f}")

        # === RECURRING SWEEP EVERY 30 MINUTES ===
        while True:
            await asyncio.sleep(POLL_INTERVAL_SECONDS)
            print(f"\n[Polling] Starting scheduled sweep...")

            await client.query(
                "Run a scheduled monitoring sweep (30-min interval):\n"
                "1) Re-read the 'Job Search Status' section from plan.md.\n"
                "2) Pass the FULL table to comms-agent in your Task prompt.\n"
                "3) Tell comms-agent to scan Gmail and Calendar for\n"
                "   anything new since the last sweep.\n"
                "4) Update plan.md with any changes."
            )

            async for message in client.receive_response():
                if isinstance(message, AssistantMessage):
                    for block in message.content:
                        if isinstance(block, TextBlock):
                            print(f"[Orchestrator] {block.text}")
                if isinstance(message, ResultMessage):
                    print(f"[Sweep Done] Cost: ${message.total_cost_usd:.4f}")
```

### 3.2 CommunicationsSubAgent

**SDK Primitive:** `AgentDefinition` (programmatic subagent)

**Invocation:** Automatically via `Task` tool when the orchestrator needs communication scanning.

**Key Design Decisions:**
- **Read-only access:** The sub-agent can only _read_ from Gmail and Calendar — no sending emails or creating events
- **No Task tool:** Sub-agents cannot spawn their own sub-agents (SDK constraint)
- **Model: `sonnet`** — Cost-effective for structured data extraction + LLM-driven matching
- **LLM-driven opportunity matching:** The orchestrator passes the full Job Search Status table in the Task prompt. The sub-agent's LLM uses this context to associate emails/events with the correct opportunity — no hardcoded rules
- **Structured output:** Returns JSON summaries with `matched_company`, `matched_position`, and `reasoning` fields for each finding

**How Opportunity Matching Works (LLM, not hardcoded):**

The orchestrator reads `plan.md`'s Job Search Status table before each sweep and includes it verbatim in the Task prompt to this sub-agent. The sub-agent's LLM then:
1. Fetches raw emails/events via MCP tools (no pre-filtering by keyword — the LLM decides relevance)
2. Reads each email's sender, subject, body, and thread context
3. Reads each calendar event's title, attendees, organizer, and description
4. Uses its judgment to determine: (a) is this job-related? (b) which existing opportunity does it match? (c) is this a new opportunity?
5. Returns structured JSON with match associations and reasoning

This approach avoids brittle keyword matching and handles edge cases like:
- Recruiter agencies emailing on behalf of a different company
- Different subject-line formats across ATS platforms
- Calendar events created by third-party schedulers (Calendly, etc.)
- Company name variations ("Acme Corp" vs "Acme Corporation" vs "acme.com")

**Sub-Agent Tool Access:**

| Tool | Access | Purpose |
|------|--------|---------|
| `mcp__career-comms__gmail_search` | Read | Search Gmail with flexible queries |
| `mcp__career-comms__gmail_get_message` | Read | Retrieve email content and headers |
| `mcp__career-comms__calendar_list_events` | Read | List events in a date range |
| `mcp__career-comms__calendar_get_event` | Read | Get event details (link, attendees) |
| `Read` | Read | Read local files if needed for context |
| `Grep` | Read | Search local files for patterns |

---

## 4. Custom MCP Tools Specification <a id="custom-mcp-tools-specification"></a>

### 4.1 Career Communications Server (`career-comms`)

**File:** `agent/tools/comms_tools.py`

#### Tool: `gmail_search`

| Property | Value |
|----------|-------|
| **Name** | `gmail_search` |
| **Description** | Search Gmail using any query string. The LLM decides what to search for. |
| **Input Schema** | `{"query": str, "max_results": int, "after_date": str}` |
| **Returns** | List of `{message_id, subject, from, date, snippet, labels}` |

**Implementation Notes:**
- Uses Google Gmail API (`googleapiclient.discovery.build("gmail", "v1")`)
- No hardcoded default query — the LLM constructs the query based on the opportunities it knows about
- `after_date` in `YYYY/MM/DD` format, mapped to Gmail's `after:` operator
- `max_results` capped at 50 per call
- Returns only metadata + snippet (not full body) for efficiency
- The LLM may call this tool multiple times with different queries (e.g., once per company, or with broad terms)

#### Tool: `gmail_get_message`

| Property | Value |
|----------|-------|
| **Name** | `gmail_get_message` |
| **Description** | Retrieve the full content and metadata of a specific Gmail message |
| **Input Schema** | `{"message_id": str}` |
| **Returns** | `{message_id, subject, from, to, date, body_text, body_html, labels, thread_id}` |

**Implementation Notes:**
- Uses `messages().get()` with `format="full"`
- Decodes base64url-encoded body parts
- Extracts plain text preferentially, falls back to HTML stripped of tags
- Returns raw content — classification and opportunity matching is handled by the LLM, not by this tool

#### Tool: `calendar_list_events`

| Property | Value |
|----------|-------|
| **Name** | `calendar_list_events` |
| **Description** | List upcoming Google Calendar events. Returns all events — the LLM decides which are job-related. |
| **Input Schema** | `{"days_ahead": int, "calendar_id": str}` |
| **Returns** | List of `{event_id, summary, start, end, location, has_meet_link}` |

**Implementation Notes:**
- Uses Google Calendar API (`googleapiclient.discovery.build("calendar", "v3")`)
- Default `calendar_id`: `"primary"`
- Default `days_ahead`: `14`
- Returns ALL events in the date range — no hardcoded keyword filtering
- The LLM determines which events are interview-related based on context from the Job Search Status table

#### Tool: `calendar_get_event`

| Property | Value |
|----------|-------|
| **Name** | `calendar_get_event` |
| **Description** | Fetch detailed metadata for a specific calendar event |
| **Input Schema** | `{"event_id": str, "calendar_id": str}` |
| **Returns** | `{event_id, summary, description, start, end, location, meeting_link, attendees[], organizer, status}` |

**Implementation Notes:**
- Extracts Google Meet / Zoom / Teams links from `conferenceData` and also returns raw description
- Returns attendee names and emails
- Returns all available metadata — the LLM handles interpretation (interviewer identification, round detection, company matching)

### 4.2 State Manager Server (`state-manager`)

**File:** `agent/tools/state_tools.py`

#### Tool: `plan_read_section`

| Property | Value |
|----------|-------|
| **Name** | `plan_read_section` |
| **Description** | Read a named section from plan.md by its heading |
| **Input Schema** | `{"section_name": str}` |
| **Returns** | `{section_name, content, line_start, line_end}` |

**Implementation Notes:**
- Parses `plan.md` using regex to find `## N. Section Name` or `## Section Name` headings
- Returns all content between the matched heading and the next heading of equal or higher level
- If section not found, returns `{found: false, available_sections: [...]}`

#### Tool: `plan_append_entry`

| Property | Value |
|----------|-------|
| **Name** | `plan_append_entry` |
| **Description** | Append a structured entry to the Job Search Status table in plan.md |
| **Input Schema** | `{"company": str, "position": str, "status": str, "date": str, "source": str, "notes": str}` |
| **Returns** | `{success: bool, table_row_count: int}` |

**Implementation Notes:**
- Locates the markdown table under `## 13. Job Search Status`
- Appends a new row: `| {company} | {position} | {status} | {date} | {source} | {notes} |`
- Validates `status` against allowed values: `Applied`, `Phone Screen`, `Interview Scheduled`, `Interviewed`, `Offer`, `Rejected`, `Withdrawn`, `Ghosted`
- Deduplicates by checking if a row with the same company + position already exists (updates instead of appending)
- Writes atomically using a temp file + rename pattern

#### Tool: `plan_update_section`

| Property | Value |
|----------|-------|
| **Name** | `plan_update_section` |
| **Description** | Replace or update content within a named section of plan.md |
| **Input Schema** | `{"section_name": str, "new_content": str, "mode": str}` |
| **Returns** | `{success: bool, chars_written: int}` |

**Implementation Notes:**
- `mode` is one of: `replace` (overwrite entire section body), `append` (add to end of section), `prepend` (add to beginning of section)
- Preserves the section heading itself
- Validates that the section exists before modifying
- Creates a backup of plan.md before each write (`plan.md.bak`)

---

## 5. Skill Definitions <a id="skill-definitions"></a>

Skills are filesystem artifacts (`.claude/skills/*/SKILL.md`) that provide Claude with domain-specific instructions. They are loaded at startup via `setting_sources=["project"]` and invoked autonomously when relevant.

### 5.1 Gmail Job Monitor Skill

**Location:** `.claude/skills/gmail-job-monitor/SKILL.md`

```yaml
---
name: gmail-job-monitor
description: >
  Scans Gmail for job-search-related correspondence and matches emails
  to known opportunities from the Job Search Status table. Use this skill
  when you need to scan, filter, or classify job-related emails from Gmail.
allowed-tools:
  - mcp__career-comms__gmail_search
  - mcp__career-comms__gmail_get_message
---
```

**Skill Instructions (Markdown Body):**

```markdown
# Gmail Job Monitor

## When to Use
Invoke this skill when the orchestrator asks to check email, scan for
job updates, or monitor correspondence from employers/recruiters.

## Context-Driven Scanning
You will receive the current Job Search Status table from plan.md as
context. Use this to:
1. Construct targeted gmail_search queries (e.g., search for each
   company name, or broad job-related terms — use your judgment)
2. Match results against known opportunities in the table
3. Identify new opportunities not yet tracked

## How to Match Emails to Opportunities (LLM Judgment)
Do NOT use hardcoded keyword rules. Instead, use your reasoning to
evaluate each email against the opportunities table:

- **Sender domain**: Does it match a known company? (e.g., @acme.com → Acme Corp)
- **Subject context**: Does it reference a role or company in the table?
- **Thread continuity**: Is this a reply in a thread about a known opportunity?
- **Body content**: Does the email mention a position, interviewer, or
  company that correlates with a tracked opportunity?
- **Recruiter agencies**: If a recruiter emails about a role at Company X,
  match to Company X, not the agency

If no match exists, flag it as a potential new opportunity with your
best guess at company and position.

## Classification (LLM Judgment)
Classify each relevant email using your understanding of the content.
Common categories include:
- `interview_invite`, `application_update`, `offer`, `rejection`,
  `recruiter_outreach`, `follow_up_needed`
But use whatever label best describes the email — these are not rigid.

## Noise Filtering (LLM Judgment)
Use your judgment to skip emails that are clearly not job-related:
- Mass marketing, newsletters, LinkedIn "jobs you may like" digests
- Calendar notification emails (handled by Calendar skill)
- Transactional receipts, social media notifications, etc.

## Output Format
Return structured JSON per email:
- subject, from, date, snippet, thread_id
- matched_company (from table or inferred, null if unknown)
- matched_position (from table or inferred, null if unknown)
- is_new_opportunity (true if not in the table)
- classification (your judgment)
- suggested_status_update (if the email implies a status change)
- reasoning (brief explanation of why you matched/classified this way)
```

### 5.2 Calendar Interview Tracker Skill

**Location:** `.claude/skills/calendar-interview-tracker/SKILL.md`

```yaml
---
name: calendar-interview-tracker
description: >
  Fetches Google Calendar events and matches interview-related events to
  known opportunities from the Job Search Status table. Use this skill
  when you need to check upcoming interviews or review past events.
allowed-tools:
  - mcp__career-comms__calendar_list_events
  - mcp__career-comms__calendar_get_event
---
```

**Skill Instructions (Markdown Body):**

```markdown
# Calendar Interview Tracker

## When to Use
Invoke this skill when the orchestrator asks about upcoming interviews,
wants to review the interview schedule, or needs to match calendar events
to tracked job opportunities.

## Context-Driven Event Analysis
You will receive the current Job Search Status table from plan.md as
context. Use this to match calendar events to known opportunities.

## How to Identify Interview Events (LLM Judgment)
Do NOT use hardcoded keyword lists. Instead, use your reasoning to
evaluate each calendar event:

- Fetch ALL events via calendar_list_events (no pre-filtering)
- For each event, consider: title, attendees, organizer, description,
  meeting links, and duration
- Use your judgment to determine if the event is interview-related
- Consider that interviews may be titled generically ("Chat with Alex",
  "Technical Discussion", etc.) — cross-reference with the opportunities
  table to determine relevance

## How to Match Events to Opportunities (LLM Judgment)
- **Attendee domains**: Does an attendee email domain match a company
  in the table? (e.g., jane@acme.com → Acme Corp)
- **Title content**: Does the title mention a company or role from the table?
- **Organizer**: Is the organizer from a known company?
- **Description**: Does it reference a position, req ID, or company?
- **Third-party schedulers**: Calendly/Goodtime events may not show
  the company directly — check the description and attendee list

If no match exists, flag it as a potential new opportunity.

## Metadata Extraction
For each matched event, extract what you can find:
- Meeting link (from conferenceData or description URLs)
- Interviewer names (from attendees, excluding the user's own email)
- Interview type/round (from title or description, if apparent)
- Duration

## Output Format
Return structured JSON per event:
- title, datetime, duration_minutes, meeting_link, attendees[]
- matched_company (from table or inferred, null if unknown)
- matched_position (from table or inferred, null if unknown)
- is_new_opportunity (true if not in the table)
- reasoning (brief explanation of why you matched this way)
```

---

## 6. LLM-Driven Opportunity Matching <a id="opportunity-matching"></a>

### 6.1 Core Principle: No Hardcoded Matching

The system does **not** use hardcoded keyword lists, regex patterns, or sender-domain lookup tables to associate emails/events with job opportunities. Instead, the LLM in the `CommunicationsSubAgent` makes all matching decisions using its reasoning capabilities and the full context of the Job Search Status table.

### 6.2 Why LLM-Driven Matching

| Hardcoded Approach (rejected) | LLM-Driven Approach (chosen) |
|-------------------------------|------------------------------|
| Breaks when ATS changes email format | Adapts to any format automatically |
| Can't handle recruiter agencies | Understands "Robert Half emailing about Acme" |
| Requires maintaining keyword lists | Zero maintenance |
| Misses company name variations | "Acme Corp" = "Acme Corporation" = "@acme.com" |
| Can't interpret ambiguous subjects | Reads full context to disambiguate |
| One-size-fits-all classification | Nuanced judgment per email |

### 6.3 Context Injection Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  BEFORE EACH SWEEP                                              │
│                                                                 │
│  1. Orchestrator calls plan_read_section("Job Search Status")   │
│     → Gets the full markdown table of tracked opportunities     │
│                                                                 │
│  2. Orchestrator constructs Task prompt:                        │
│     ┌───────────────────────────────────────────────────────┐   │
│     │ "Scan Gmail and Calendar for job-related activity.    │   │
│     │  Here are my current tracked opportunities:           │   │
│     │                                                       │   │
│     │  | Company    | Position        | Status       | ...  │   │
│     │  |------------|-----------------|--------------|---    │   │
│     │  | Acme Corp  | Software Eng    | Applied      | ...  │   │
│     │  | Initech    | Backend Dev     | Interviewing | ...  │   │
│     │  | Globex     | Full Stack      | Phone Screen | ...  │   │
│     │                                                       │   │
│     │  Match any emails or events to these opportunities.   │   │
│     │  Flag anything new that isn't in the table."          │   │
│     └───────────────────────────────────────────────────────┘   │
│                                                                 │
│  3. CommunicationsSubAgent LLM receives this full context       │
│     and uses it to make matching decisions                      │
└─────────────────────────────────────────────────────────────────┘
```

### 6.4 Matching Decision Output Schema

Each email and event returned by the sub-agent includes match metadata:

```json
{
  "matched_company": "Acme Corp",
  "matched_position": "Software Engineer",
  "is_new_opportunity": false,
  "classification": "interview_invite",
  "suggested_status_update": "Interview Scheduled",
  "reasoning": "Email from jane@acme.com with subject 'Interview scheduling for SWE role' matches the Acme Corp / Software Engineer opportunity currently at 'Applied' status."
}
```

The `reasoning` field is critical — it provides an audit trail for why the LLM made a specific match, enabling the user to review and correct mistakes.

### 6.5 Handling Ambiguity

When the LLM cannot confidently match an email/event:
- It sets `matched_company` and `matched_position` to `null`
- It sets `is_new_opportunity` to `false` (since it doesn't know)
- It adds a `reasoning` explaining the ambiguity
- The orchestrator can flag these for human review rather than auto-updating plan.md

---

## 7. Polling & Scheduling Architecture <a id="polling-architecture"></a>

### 7.1 Polling Strategy

| Trigger | When | Behavior |
|---------|------|----------|
| **Launch sweep** | Application startup | Full scan of recent emails (last 7 days) + upcoming calendar events (next 14 days) |
| **Recurring sweep** | Every 30 minutes | Incremental scan since last sweep timestamp |

### 7.2 Implementation Design

The polling loop is implemented inside `main.py` using `asyncio`, keeping the `ClaudeSDKClient` session alive across sweeps for conversation continuity.

```python
# main.py — STRUCTURAL REFERENCE ONLY
import asyncio
from orchestrator import run_sweep
from config import POLL_INTERVAL_SECONDS  # 1800 (30 min)

async def main():
    # The ClaudeSDKClient session persists across sweeps
    async with create_orchestrator_client() as client:
        # 1. LAUNCH SWEEP — runs immediately on app start
        print("[Career Tracker] Running initial sweep...")
        await run_sweep(client, sweep_type="full")

        # 2. RECURRING SWEEPS — every 30 minutes
        while True:
            await asyncio.sleep(POLL_INTERVAL_SECONDS)
            print("[Career Tracker] Running scheduled sweep...")
            await run_sweep(client, sweep_type="incremental")

if __name__ == "__main__":
    asyncio.run(main())
```

### 7.3 Sweep Types

| Sweep Type | `gmail_search` behavior | `calendar_list_events` behavior |
|------------|------------------------|--------------------------------|
| **Full** (launch) | LLM queries emails from last 7 days | LLM fetches events for next 14 days |
| **Incremental** (30-min) | LLM queries emails since last sweep timestamp | LLM fetches events for next 14 days (re-checks for changes) |

### 7.4 Last Sweep Timestamp

A `last_sweep_timestamp` is maintained in the Agent Activity Log section of `plan.md`. The orchestrator reads this before each incremental sweep and passes it to the sub-agent so the LLM can construct appropriate `after_date` queries.

### 7.5 Graceful Shutdown

- The polling loop respects `KeyboardInterrupt` (Ctrl+C) for graceful exit
- The `ClaudeSDKClient` is wrapped in `async with` for clean disconnection
- No data loss: if interrupted mid-sweep, the next launch sweep will re-scan

### 7.6 Configuration

| Setting | Default | Location | Description |
|---------|---------|----------|-------------|
| `POLL_INTERVAL_SECONDS` | `1800` | `agent/config.py` | Time between recurring sweeps (30 min) |
| `LAUNCH_LOOKBACK_DAYS` | `7` | `agent/config.py` | How far back to scan on first launch |
| `CALENDAR_LOOKAHEAD_DAYS` | `14` | `agent/config.py` | How far ahead to scan for calendar events |

---

## 8. State Management & plan.md Synchronization <a id="state-management"></a>

### 8.1 Design Principles

1. **plan.md is the source of truth** — All job search state lives in this file
2. **Atomic writes** — Use temp-file + rename to prevent corruption
3. **Backup before write** — Maintain `plan.md.bak` for rollback
4. **Deduplication** — Company + position uniquely identifies a row; updates overwrite, never duplicate
5. **Append-only log** — A separate `## Agent Activity Log` section captures timestamped actions

### 8.2 plan.md Section Contract

The state management tools expect `plan.md` to follow this structure:

```
## 13. Job Search Status

| Company | Position | Status | Last Updated | Source | Notes |
|---------|----------|--------|-------------|--------|-------|
| ... rows ... |

## Agent Activity Log

| Timestamp | Action | Details |
|-----------|--------|---------|
| ... rows ... |
```

### 8.3 Synchronization Flow

```
Orchestrator reads Job Search Status from plan.md
        │
        ▼
Orchestrator constructs Task prompt with FULL opportunity table
        │
        ▼
CommunicationsSubAgent receives context + scans Gmail + Calendar
        │
        ▼
LLM matches emails/events to opportunities (or flags as new)
        │
        ▼
Returns structured JSON with matched_company, matched_position, reasoning
        │
        ▼
Orchestrator receives results via Task tool
        │
        ▼
For each finding:
  ├─ matched_company + matched_position present?
  │   ├─ YES (existing) → plan_update_section (update status, notes)
  │   ├─ YES (new)      → plan_append_entry (new row)
  │   └─ NULL (ambiguous) → Log for human review, do not auto-update
  │
  └─ Log action to "Agent Activity Log" with reasoning
        │
        ▼
Update last_sweep_timestamp in Agent Activity Log
        │
        ▼
Orchestrator summarizes changes to user
```

---

## 9. Google API Authentication Strategy <a id="google-api-authentication-strategy"></a>

### 9.1 OAuth 2.0 Flow (Recommended)

```
┌─────────────┐     ┌─────────────────┐     ┌──────────────────┐
│  First Run   │────►│  OAuth Consent  │────►│  token.json      │
│  (no token)  │     │  Screen (browser│     │  (cached creds)  │
│              │     │  opens)         │     │  Auto-refreshes  │
└─────────────┘     └─────────────────┘     └──────────────────┘
```

**Scopes Required:**

| Scope | API | Access |
|-------|-----|--------|
| `gmail.readonly` | Gmail API | Read-only access to messages and threads |
| `calendar.readonly` | Google Calendar API | Read-only access to events |

**Files:**
- `agent/credentials/client_secret.json` — OAuth client config from Google Cloud Console (gitignored)
- `agent/credentials/token.json` — Cached access/refresh token (gitignored, auto-generated)

### 9.2 Setup Steps (Manual, Pre-Implementation)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project or select existing
3. Enable **Gmail API** and **Google Calendar API**
4. Create **OAuth 2.0 Client ID** (Desktop application type)
5. Download `client_secret.json` to `agent/credentials/`
6. On first run, the agent opens a browser for consent; token is cached thereafter

### 9.3 Security Considerations

- `client_secret.json` and `token.json` MUST be in `.gitignore`
- Token refresh is handled automatically by `google-auth-oauthlib`
- Scopes are read-only — the agent cannot send emails or create calendar events
- The `.env` file will store `GOOGLE_CREDENTIALS_PATH=./agent/credentials/client_secret.json`

---

## 10. Data Flow & Sequence Diagrams <a id="data-flow"></a>

### 10.1 Full Monitoring Sweep Sequence

```
Launch/Timer            Orchestrator              CommsSubAgent           Gmail API    Calendar API    plan.md
     │                      │                          │                     │              │            │
     │  Trigger sweep       │                          │                     │              │            │
     │─────────────────────►│                          │                     │              │            │
     │                      │                          │                     │              │            │
     │                      │  plan_read_section("Job Search Status")        │              │            │
     │                      │────────────────────────────────────────────────────────────────────────────►│
     │                      │  current opportunity table                     │              │            │
     │                      │◄────────────────────────────────────────────────────────────────────────────│
     │                      │                          │                     │              │            │
     │                      │  Task("Scan comms.       │                     │              │            │
     │                      │   Here are my tracked    │                     │              │            │
     │                      │   opportunities:         │                     │              │            │
     │                      │   | Acme | SWE | ... |   │                     │              │            │
     │                      │   Match findings to      │                     │              │            │
     │                      │   these opportunities.") │                     │              │            │
     │                      │─────────────────────────►│                     │              │            │
     │                      │                          │                     │              │            │
     │                      │                          │  gmail_search()     │              │            │
     │                      │                          │  (LLM-chosen query) │              │            │
     │                      │                          │────────────────────►│              │            │
     │                      │                          │  results[]          │              │            │
     │                      │                          │◄────────────────────│              │            │
     │                      │                          │                     │              │            │
     │                      │                          │  gmail_get_message()│              │            │
     │                      │                          │────────────────────►│              │            │
     │                      │                          │  full message       │              │            │
     │                      │                          │◄────────────────────│              │            │
     │                      │                          │                     │              │            │
     │                      │                          │  (LLM matches email │              │            │
     │                      │                          │   to opportunity    │              │            │
     │                      │                          │   using table ctx)  │              │            │
     │                      │                          │                     │              │            │
     │                      │                          │  calendar_list()    │              │            │
     │                      │                          │  (ALL events, no    │              │            │
     │                      │                          │   keyword filter)   │              │            │
     │                      │                          │─────────────────────┼─────────────►│            │
     │                      │                          │  events[]           │              │            │
     │                      │                          │◄─────────────────────────────────── │            │
     │                      │                          │                     │              │            │
     │                      │                          │  (LLM matches events│              │            │
     │                      │                          │   to opportunities) │              │            │
     │                      │                          │                     │              │            │
     │                      │  JSON w/ matched_company,│                     │              │            │
     │                      │  matched_position,       │                     │              │            │
     │                      │  reasoning per item      │                     │              │            │
     │                      │◄─────────────────────────│                     │              │            │
     │                      │                          │                     │              │            │
     │                      │  plan_append_entry / plan_update_section       │              │            │
     │                      │  (based on LLM match results)                  │              │            │
     │                      │────────────────────────────────────────────────────────────────────────────►│
     │                      │  {success: true}          │                     │              │            │
     │                      │◄────────────────────────────────────────────────────────────────────────────│
     │                      │                          │                     │              │            │
     │  "Sweep complete.    │                          │                     │              │            │
     │   2 emails matched,  │                          │                     │              │            │
     │   1 new opportunity  │                          │                     │              │            │
     │   found"             │                          │                     │              │            │
     │◄─────────────────────│                          │                     │              │            │
     │                      │                          │                     │              │            │
     │  [Sleep 30 min]      │                          │                     │              │            │
     │  ─ ─ ─ ─ ─ ─ ─ ─ ─ ►│  (next sweep)            │                     │              │            │
```

---

## 11. File & Directory Structure <a id="file-structure"></a>

New files to create (under the existing `jobapps/` project root):

```
jobapps/
├── plan.md                          ← THIS FILE (source of truth)
├── agent/                           ← New: Python agent package
│   ├── __init__.py
│   ├── main.py                      ← Entry point: initializes orchestrator
│   ├── orchestrator.py              ← CareerOrchestratorAgent logic
│   ├── config.py                    ← Configuration (polling interval, lookback days, paths)
│   ├── requirements.txt             ← Python dependencies
│   ├── .env                         ← Agent-specific env vars (gitignored)
│   ├── credentials/                 ← Google OAuth credentials (gitignored)
│   │   ├── client_secret.json       ← OAuth client config
│   │   └── token.json               ← Cached auth token (auto-generated)
│   ├── tools/                       ← Custom MCP tool implementations
│   │   ├── __init__.py
│   │   ├── comms_tools.py           ← Gmail + Calendar tools + MCP server
│   │   ├── state_tools.py           ← plan.md read/write tools + MCP server
│   │   └── google_auth.py           ← Shared Google OAuth helper
│   └── tests/                       ← Unit tests
│       ├── __init__.py
│       ├── test_comms_tools.py
│       └── test_state_tools.py
├── .claude/
│   └── skills/                      ← Agent Skills
│       ├── gmail-job-monitor/
│       │   └── SKILL.md
│       └── calendar-interview-tracker/
│           └── SKILL.md
```

---

## 12. Dependency Manifest <a id="dependency-manifest"></a>

**File:** `agent/requirements.txt`

```
claude-agent-sdk>=0.1.0
google-api-python-client>=2.100.0
google-auth-httplib2>=0.2.0
google-auth-oauthlib>=1.2.0
aiohttp>=3.9.0
python-dotenv>=1.0.0
pytest>=8.0.0
pytest-asyncio>=0.23.0
```

**Why each dependency:**

| Package | Purpose |
|---------|---------|
| `claude-agent-sdk` | Core SDK for orchestrator, sub-agents, tools, skills |
| `google-api-python-client` | Gmail API and Calendar API client |
| `google-auth-httplib2` | HTTP transport for Google API auth |
| `google-auth-oauthlib` | OAuth 2.0 flow for desktop applications |
| `aiohttp` | Async HTTP (may be needed by SDK MCP tools) |
| `python-dotenv` | Load `.env` configuration |
| `pytest` / `pytest-asyncio` | Testing framework for async tool handlers |

---

## 13. Job Search Status <a id="job-search-status"></a>

> **This section is the agent-managed source of truth.** The Career Tracker Agent appends and updates rows here automatically based on Gmail and Calendar findings.

| Company | Position | Status | Last Updated | Source | Notes |
|---------|----------|--------|-------------|--------|-------|
| _(Agent will populate this table during operation)_ | | | | | |

---

## 14. Implementation Roadmap <a id="implementation-roadmap"></a>

### Phase 1: Foundation (Estimated: 2-3 hours)
- [ ] Create `agent/` directory structure
- [ ] Set up `requirements.txt` and virtual environment
- [ ] Implement `google_auth.py` (OAuth flow + token caching)
- [ ] Implement `state_tools.py` (plan.md read/write/append)
- [ ] Write unit tests for state tools against a test markdown file

### Phase 2: Communication Tools (Estimated: 3-4 hours)
- [ ] Implement `comms_tools.py` — `gmail_search` and `gmail_get_message` (generic, no hardcoded filters)
- [ ] Implement `comms_tools.py` — `calendar_list_events` and `calendar_get_event` (returns all events, no keyword filtering)
- [ ] Create both MCP servers (`career-comms`, `state-manager`)
- [ ] Write unit tests with mocked Google API responses

### Phase 3: Agent Wiring + Polling Loop (Estimated: 3-4 hours)
- [ ] Implement `orchestrator.py` with `ClaudeSDKClient` setup
- [ ] Define `CommunicationsSubAgent` via `AgentDefinition` with LLM-driven matching prompt
- [ ] Implement context-injection pattern: orchestrator reads plan.md, passes table to sub-agent in Task prompt
- [ ] Wire MCP servers into `ClaudeAgentOptions`
- [ ] Implement `main.py` with launch sweep + 30-minute `asyncio` polling loop
- [ ] Implement `config.py` with `POLL_INTERVAL_SECONDS`, `LAUNCH_LOOKBACK_DAYS`, `CALENDAR_LOOKAHEAD_DAYS`
- [ ] Add graceful shutdown handling (KeyboardInterrupt)

### Phase 4: Skills (Estimated: 1-2 hours)
- [ ] Create `.claude/skills/gmail-job-monitor/SKILL.md` (LLM-judgment-based, no hardcoded rules)
- [ ] Create `.claude/skills/calendar-interview-tracker/SKILL.md` (LLM-judgment-based, no hardcoded rules)
- [ ] Test skill discovery and invocation

### Phase 5: Integration Testing (Estimated: 2-3 hours)
- [ ] End-to-end test: OAuth → Gmail scan → LLM matches to opportunity → plan.md update
- [ ] End-to-end test: OAuth → Calendar scan → LLM matches to opportunity → plan.md update
- [ ] Test LLM matching accuracy: verify emails get associated with correct opportunities
- [ ] Test new opportunity detection: verify untracked companies get flagged as `is_new_opportunity`
- [ ] Test deduplication logic (re-running sweep doesn't create duplicate rows)
- [ ] Test polling loop: verify 30-minute interval, incremental scanning, timestamp tracking
- [ ] Test error handling (expired token, API quota, malformed plan.md)

### Phase 6: Polish (Estimated: 1-2 hours)
- [ ] Add `--dry-run` flag for preview without writes
- [ ] Update `.gitignore` for credentials and token files
- [ ] Final documentation pass on this plan.md

---

## 15. Risk Register & Mitigations <a id="risk-register"></a>

| Risk | Severity | Mitigation |
|------|----------|------------|
| Google OAuth token expires during long-running session | Medium | Auto-refresh via `google-auth-oauthlib`; re-auth fallback in `google_auth.py` |
| Gmail API rate limiting (250 quota units/user/sec) | Low | Batch requests; respect `429` responses with exponential backoff; 30-min polling avoids burst |
| `plan.md` concurrent write corruption | Medium | Atomic write via temp file + `os.replace()`; backup before write |
| Sub-agent returns malformed JSON | Medium | Orchestrator validates structure before calling state tools |
| Windows command line length limit for sub-agent prompts | Medium | Large opportunity tables may exceed 8191 chars — truncate or summarize table if >50 rows |
| Skill not discovered by SDK | Low | Verify `setting_sources=["project"]` is set; check `.claude/skills/` path |
| LLM mismatches email to wrong opportunity | Medium | `reasoning` field provides audit trail; user can review and correct; ambiguous matches are flagged rather than auto-committed |
| LLM hallucinated company/position for new opportunity | Low | Orchestrator flags `is_new_opportunity` items for human review before committing to plan.md |
| Cost accumulation from 30-min polling | Medium | Sub-agent uses `sonnet` model; `max_turns=20` cap per sweep; `max_budget_usd` configurable |
| Missing meeting link in calendar event | Low | LLM checks `conferenceData` first, then scans description for URLs |
| Calendar returns too many non-interview events | Low | LLM filters using judgment + opportunity context; only matched events are reported |

---

## Agent Activity Log

> **This section is auto-populated by the Career Tracker Agent during operation.**

| Timestamp | Action | Details |
|-----------|--------|---------|
| 2026-02-13T00:00:00Z | Plan Created | Initial architectural plan generated. Awaiting manual approval. |
| 2026-02-13T00:00:00Z | Plan Revised | Added: LLM-driven opportunity matching (Section 6), polling architecture with launch + 30-min interval (Section 7). Removed all hardcoded keyword matching from tools and skills. Updated sub-agent to receive opportunity table context. |

---

*This plan was generated on February 13, 2026. No implementation code has been executed. Awaiting manual approval before proceeding to Phase 1.*
