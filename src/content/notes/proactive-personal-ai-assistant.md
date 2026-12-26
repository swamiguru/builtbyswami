> **TL;DR:** Tired of notification overload and fragmented context across Gmail, Google Calendar, and SMS, I built a personal AI assistant using a **thin Kotlin/Jetpack Compose Android client** and a **Python FastAPI + Gemini backend on Google Cloud Run**. Inspired by **Google Duet** and **Muse**, it connects the dots across channels, filters out noise before it buzzes my phone, and turns scattered alerts into one calm daily brief.

![Hero Illustration: From Notification Noise to Calm Executive Clarity](/notes/personal-assistant/hero_personal_assistant.svg)

---

## Why I Built This: The Inspiration

Most "AI assistants" today are reactive: you open an app, type a prompt, and wait for an answer. What actually sold me on the future of personal software were **Google Duet** and **Muse**—tools designed around the idea that an assistant should *already be paying attention* and surface the right context before you even think to ask.

My daily reality looked very different:
- An SMS would arrive with a cryptic order ID (`CP007847276`), while the actual product name and delivery details sat buried in Gmail.
- A colleague would email asking *"Does 5 PM still work?"* while my Calendar sat in another app.
- Bank and UPI debit alerts, OTPs, and newsletters constantly buzzed my phone alongside genuinely urgent messages.
- Promises I made in sent emails (*"I'll send the deck by Friday"*) had no easy way to track themselves.

I wanted a single, calm executive layer over my own data—one I owned, could customize, and could run in the cloud for pennies.

---

## How It Works: From Raw Signals to Calm Action

The core design principle is **Thin Android Client + Proactive Cloud Brain**.

![System Architecture Diagram](/notes/personal-assistant/architecture_diagram.svg)

### 1. Real-Time Signal Capture (Android)
On the phone, an Android `NotificationListenerService` (`AssistantNotificationListener`) watches incoming **Google Messages / SMS** notifications. It deduplicates repeated posts over a 5-minute window, caches direct-reply actions locally so I can reply right from the assistant, and forwards the payload to my backend over HTTPS. (Apps like WhatsApp and Telegram are explicitly blocked at both the client and server layers for privacy.)

### 2. Deterministic Guardrails Before AI
Before calling an LLM, the FastAPI backend runs fast, deterministic rules:
- **Noise & OTP Suppression:** Transient 2FA/OTP codes, password resets, and small routine UPI debits below a configurable threshold (`BANK_ALERT_MIN_INR`) are suppressed from buzzing my phone and quietly batched into the daily spend total.
- **Quiet Hours & Meeting Awareness:** Between **10:00 PM and 7:00 AM** (`Asia/Kolkata`), or while I'm actively in a Google Calendar meeting, non-VIP pushes are held and delivered later as a single catch-up bundle once the meeting ends.

### 3. Cross-Channel AI Triage (Gemini Structured Outputs)
Three times a day (**8:00 AM Morning**, **1:30 PM Midday**, **8:30 PM Evening** via Google Cloud Scheduler)—or on demand—the backend pulls:
- Recent **Gmail** threads and sent messages
- Upcoming **Google Calendar** events (including conflict & marathon-block detection)
- Recent **SMS/Messages** notifications
- Persistent **User Memory** (key contacts, VIPs, preferences—40+ learned facts so far)

It sends this context to **Gemini (`gemini-3.5-flash-lite` with `gemini-3.5-flash` fallback)** using the `google-genai` SDK with **Pydantic structured outputs** (`TriageBrief`). Gemini cross-references channels, drafts ready-to-send email replies, extracts calendar events, and writes a 3-bullet executive brief (**Focus**, **Schedule**, **Activity**).

---

## Inside the App: Real Screenshots

The Android app is built with **Jetpack Compose** and a **Material 3 Expressive** warm botanical-olive theme across four tabs: **Today**, **Ask**, **Activity**, and **Settings**—plus two Home Screen Widgets.

### 1. Today — Daily Brief & Actionable Triage Cards
Shows the **Daily Brief** card with a live triage counter (`1 need action · 4 cleared today`), a **Listen** button (Android Text-to-Speech), channel filters (`All`, `Gmail`, `Messages`, `Calendar`), and prioritized cards like *Bank Transaction Alert* (`₹1,390.00` ICICI debit flagged as *Worth a look*, while smaller spends like `₹510` at PVR INOX are quietly summarized).

![Today Tab — Daily Brief & Actionable Triage Cards](/notes/personal-assistant/screenshot_today.jpg)

### 2. Ask — Instant Answers, Quick Commands & Natural-Language Rules
Provides one-tap **Instant answers** (*Unread emails*, *Today's schedule*, *Free focus blocks*, *Today's spend*, *Upcoming bills*, *Waiting on replies*) and **Quick commands** (*Day recap*, *Prep next meeting*, *Watch an email...*, *Balance alert...*) alongside voice and text chat.

![Ask Tab — Instant Answers, Quick Commands & Natural-Language Rules](/notes/personal-assistant/screenshot_ask.jpg)

### 3. Activity — Thermal Receipt Daily Ledger & Weekly Rhythm
Renders today's expenses as a **Money & Bills Daily Ledger** styled like a crisp thermal paper receipt, paired with a **Weekly Rhythm** tracker (`95 cleared this week`, `18d streak`, `~190m saved`).

![Activity Tab — Thermal Receipt Daily Ledger & Weekly Rhythm](/notes/personal-assistant/screenshot_activity.jpg)

### 4. Settings — Personal Memory, Quiet Mode & Tactile Soundscapes
Lets me manage **Personal Memory** (currently at `40 learned facts & preferences — Executive Twin`), **Quiet Mode (10 PM – 7 AM)**, **Tactile Soundscapes**, **Daily Spend Cap**, and **Cloud Run** sync.

![Settings Tab — Personal Memory, Quiet Mode & Tactile Soundscapes](/notes/personal-assistant/screenshot_settings.jpg)

---

## Real-World Examples: Emails & Suggested Replies

One of the highest-value features is how the assistant turns incoming emails into **1-tap `draft_reply` cards**—complete with calendar awareness and clean formatting—so I rarely have to open the full Gmail app just to send a thoughtful response.

### Example 1: Scheduling Request (Calendar-Aware Reply)
**Incoming Email:**
> **From:** Rohan Mehta (`rohan@acme.io`)  
> **Subject:** Technical SEO Review — Thursday?  
> **Snippet:** *"Hey Swami, can we do a quick 30-min technical SEO review this Thursday afternoon? Let me know what time works on your end."*

**Assistant Triage Card (`Gmail · Worth a look`):**
- **Summary:** Rohan wants to schedule a 30-min Technical SEO Review on Thursday afternoon. Your calendar is free from 3:00–4:30 PM.
- **1-Tap Suggested Reply:**
  > Hi Rohan,
  >
  > Thursday afternoon works well for me. Would 3:30 PM – 4:00 PM IST work on your end?
  >
  > If that's good, I'll lock it on the calendar.
  >
  > Best,  
  > Swami
- **1-Tap Actions:** `Send Reply` · `Add to Calendar`

---

### Example 2: Cross-Channel Callback / Order Follow-Up
**Incoming Email + SMS:**
> **Gmail (`support@nobroker.in`):** *"Your property callback request #NB48219 is scheduled for tomorrow between 11 AM and 1 PM."*  
> **SMS (`NoBroker`):** *"Reminder: Callback scheduled for #NB48219. Reply or call if you need to reschedule."*

**Assistant Triage Card (`Cross-Channel · Focus`):**
- **Summary:** Linked your NoBroker SMS to the Gmail thread (`#NB48219`). You have a conflicting call at 11:30 AM tomorrow.
- **1-Tap Suggested Reply:**
  > Hi Team,
  >
  > Thanks for the update on request #NB48219. I have a conflict around 11:30 AM tomorrow—could we move the callback to after 2:00 PM IST instead?
  >
  > Best,  
  > Swami
- **1-Tap Actions:** `Send Reply` · `Snooze`

---

### Example 3: "Waiting On" Gentle Nudge (48h+ No Reply)
**Sent Email (48+ hours ago with no response):**
> **To:** Priya Nair (`priya@studio.in`)  
> **Subject:** Updated Project Tracker & Milestones

**Assistant Triage Card (`Gmail · Waiting On`):**
- **Summary:** You sent the updated project tracker to Priya 2 days ago and haven't heard back yet.
- **1-Tap Suggested Reply:**
  > Hi Priya,
  >
  > Just floating this back up in case it got buried—let me know if the updated milestones look good to you, or if you'd like any changes before Friday.
  >
  > Best,  
  > Swami
- **1-Tap Actions:** `Send Nudge` · `Mark Done`

---

## The Tech Stack

| Layer | Technology | Why I Chose It |
| :--- | :--- | :--- |
| **Mobile Client** | **Kotlin, Jetpack Compose, Material 3** | Native `NotificationListenerService`, declarative UI, Home Screen Widgets, and voice input/TTS |
| **Backend API** | **Python 3.12, FastAPI, Pydantic v2** | Fast iteration, clean data validation, and strict schemas for LLM outputs |
| **AI / LLM** | **Google `google-genai` SDK (`gemini-3.5-flash-lite` & `gemini-3.5-flash`)** | Low-latency, low-cost structured JSON triage with automatic model fallback |
| **Data & State** | **Google Cloud Firestore** | Serverless persistence for briefs, memory facts, spend ledger, commitments, and OAuth tokens |
| **Scheduling & Push** | **Cloud Run, Cloud Scheduler, Cloud Tasks, Firebase Cloud Messaging (FCM)** | Serverless hosting, scheduled 3x/day briefs, exact-time deferred reminders, and reliable Android pushes |
| **Integrations** | **Gmail API & Google Calendar API (OAuth2)** | Direct read/reply for email threads and event creation/rescheduling |

---

## The Real Value: What Changed Day-to-Day

1. **Zero Notification Anxiety:** Routine UPI pings and OTPs no longer interrupt deep work, yet I still see my exact daily spend on a clean ledger at the end of the day.
2. **No More App-Hopping:** Seeing an SMS alongside its Gmail context—or an email meeting request alongside my free calendar slots—saves dozens of tiny context switches every day.
3. **190+ Minutes Saved Weekly:** With 1-tap draft replies, quiet hours, and meeting-aware bundling, I clear ~95 items a week in a fraction of the time.
4. **Natural-Language Watchers:** Instead of writing code for new alerts, I can just tap **Watch an email...** or **Balance alert...** in the **Ask** tab and create a live rule in plain English.

---

## What's Next

I'm continuing to refine **multi-step approval flows** (like 1-tap rescheduling a double-booked meeting and emailing attendees in one action) and deeper **commitment tracking** across channels.

If you're thinking about building your own personal AI tool, my biggest takeaway is: **combine deterministic guardrails with structured LLM outputs.** The magic isn't just the AI—it's knowing when *not* to interrupt you.

---

## Want to Build Something Like This for Your Business?

If you're a **small business, founder, or team** drowning in scattered emails, customer messages, invoices, and calendar chaos—and you'd like to collaborate on a custom AI assistant or workflow tailored to your operations—I'd love to chat.

Whether it's connecting your inbox and CRM, automating daily briefs, or building a lightweight mobile/cloud tool your team will actually use, **reach out via [builtbyswami.com/work-with-me](/work-with-me)** and let's build something calm and practical together.
