# Nexus product specification

The goal is to complete larger projects using hardware and subscriptions people already own. The README describes the current build. This document describes the intended product.

## Workspace

One conversation occupies the main area. A sidebar organizes pinned chats, folders and projects. A composer supports text, editable voice transcription, attachments and model presets. Standalone chat and projects share the interface. The dashboard summarizes each worker’s assignment, latest result, blockers, local consumption and provider limits where reported. Unknown balances stay unknown. No parallel chat panes.

## Planning and design

The lead asks focused questions about users, outcomes, constraints and acceptance tests. Identify claims needing current evidence. Web research requires consent and source links. For visual projects, propose alternatives, collect feedback and freeze an approved reference image plus layout notes before spending implementation tokens. Track which revision each task uses. Skip this step for nonvisual projects. Recommend roles and let the user change assignments before launch.

## Routing

Keep account, provider integration, accessible model and tool capability separate. Discover using supported interfaces. Ask before spending allowance on model research. Research public identifiers only, then join results with private quota data locally. Manual mappings and offline defaults remain available. Cache evidence dates and allow overrides.

Filter candidates by permission, capability, data sensitivity, availability, cost ceiling and user choice before ranking by quality, speed and remaining allowance. Local-only work pauses if local execution fails. Paid API usage requires explicit opt-in. Never pool accounts to evade limits. No Nexus balance, billing backend or bundled keys. Store credentials in OS-protected storage or rely on official sign-in sessions.

## Coordination

A project has a versioned brief, decisions, pending tasks and acceptance tests. Each task records a role, model, base commit, allowed paths, dependencies, latest checkpoint and verification results. Pass summaries through the lead. Save checkpoints after each step so interrupted work survives quota exhaustion.

For code changes use isolated Git worktrees plus centrally enforced path ownership. If Interface owns index.html, Engineering requests its required DOM hooks and edits the script separately. Queue overlapping edits. Validate the diff against ownership, integrate in order, rebuild against the latest base and run tests. Stop on conflicts or stale approvals. Never overwrite another worker’s changes silently.

## Trust and remote operation

Default to loopback and manual startup. Background mode, startup at login and paired remote devices require independent opt-ins. A phone should support live observation, pausing and exclusive manual takeover. A separate permission service must enforce resource grants even if a model ignores its instructions. Start with an isolated browser. Deny access to personal folders, credentials and unrestricted shell commands by default. Support one-task grants, persistent scoped grants and revocation. Recheck recipients and attachments before external actions. Keep notification previews generic.

## Distribution

Keep user projects, account data and logs out of the source repository. Publish reviewed version tags with changelogs, tests and signed platform artifacts. Verify signatures before an install, preserve local data, support rollback and offer relaunch. Include third-party licence notices for any reused components.
