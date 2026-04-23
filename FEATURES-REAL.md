# Religious Reading App - Required Features

Detailed feature descriptions based on the Veritas AI reference app. This specification is generic and applies to any religious text (Bible, Quran, Torah, etc.). The AI agent configures the specific text type during app creation.

---

## 1. Text Reading

### Book & Chapter Navigation
The app displays the complete religious text organized hierarchically. Users see a list of books grouped by division (such as Old Testament and New Testament for Bible). Each book shows its name and the number of chapters it contains.

When a user selects a book, they see a grid of chapter numbers. Tapping a chapter number opens the reading view for that chapter.

### Chapter Reading View
The chapter view displays all verses in order. Each verse shows its verse number followed by the text content. Verses are rendered as individual paragraphs with clear visual separation.

Section titles (also called pericopes or passage headings) appear inline before their relevant verses. For example, a title like "The Creation" might appear before Genesis 1:1, or "The Beatitudes" before Matthew 5:3. These titles help readers understand the passage context.

Navigation arrows at the top and bottom of the chapter allow moving to the previous or next chapter. The current book and chapter are displayed in the header.

### Font Size
Users can adjust the text size using a slider in settings. The font size applies to all verse text throughout the app. The selected size is saved and persists across sessions.

---

## 2. Verse Actions Popup

When a user taps on a verse in the reading view, a popup menu appears with action buttons.

### Popup Trigger
Tapping any verse in the chapter reading view opens the verse action popup. The popup appears near the tapped verse.

### Action Buttons

The popup contains these buttons:

1. **Highlight** - Opens a color picker with 4 colors:
   - Yellow - general interest, memorable passages
   - Green - promises, blessings, positive messages
   - Blue - commands, instructions, wisdom
   - Pink - love, relationships, emotional content

   Tapping a color applies that highlight. The verse then displays with a colored background. Tapping the same color on an already-highlighted verse removes the highlight.

2. **Favorite** (heart icon) - Saves the verse to favorites. The heart fills in when bookmarked. Users can optionally add a personal note when bookmarking.

3. **Copy** - Copies the verse text and reference to clipboard. Shows a toast confirmation.

4. **Share** - Opens the native share sheet (Web Share API) to share the verse. Falls back to clipboard copy if sharing isn't supported.

5. **Note** - Opens a text editor to add a personal study note. Each verse can have one note. If a note exists, editing replaces the previous content.

6. **Explain** - Sends the verse to AI for explanation (see AI Verse Explanation section).

### Visual Indicators in Reading View
- Highlighted verses show colored backgrounds
- Bookmarked verses show a filled heart icon
- Verses with notes show a small note icon

---

## 3. Favorites Page

A dedicated page showing all user-saved content.

### Content Displayed
The Favorites page shows:
- All bookmarked verses
- All highlighted verses
- All verses with notes

For each item:
- The full verse text
- Book, chapter, verse reference
- Date saved
- Highlight color (if highlighted)
- Personal note (if any)

### Organization
Items are grouped by book name for easy navigation. Tapping any item navigates to that verse in the reading view.

### Management
Users can:
- Delete bookmarks
- Remove highlights
- Edit or delete notes
- Filter by type or highlight color

---

## 4. Reading Streak

The app tracks how many consecutive days the user has read.

### How Streaks Work
A reading day is counted when the user opens any chapter in the reading view. The first time a user reads on a new calendar day, the streak increments by one.

If a user misses a day (doesn't open any chapter), the streak resets to zero the next time they read.

### Streak Display
The home screen prominently shows the current streak (e.g., "7 days") with a flame icon. It also shows the user's all-time best streak.

### Milestones
When users reach significant streak numbers, they see a celebration animation. Milestone thresholds are: 7 days, 14 days, 21 days, 30 days, 50 days, 100 days.

---

## 5. AI Chat

A conversational chat interface where users can ask questions about the religious text.

### Chat Interface
The chat displays as a conversation with message bubbles. User messages appear on the right with a person icon. AI responses appear on the left with a sparkle icon.

When the AI is generating a response, a loading spinner appears in a bubble on the left side.

### AI Personality
The AI acts as a "wise and kind spiritual coach" with a pastoral tone. The system prompt instructs it to:
- Respond based on the configured religious text
- Quote relevant passages with full references
- Maintain a compassionate tone
- Keep responses concise (2-3 paragraphs maximum)
- Redirect off-topic questions gently toward spiritual topics
- Use paragraph breaks for readability

### Quick Topic Buttons
When the chat is empty, preset topic buttons appear: Love, Peace, Faith, Prayer, Forgiveness, Hope. Tapping one sends that word as the first message.

### Message Actions
Tapping a message reveals action buttons:
- **Copy** - copies the message text to clipboard
- **Share** - opens native share sheet (or copies to clipboard as fallback)

### Chat History
For signed-in users, chat messages are saved to the database. When returning to the chat page, the last 10 message pairs (user + assistant) are loaded and displayed.

### AI Model
Uses OpenRouter API with the Google Gemini 2.5 Flash model. The language parameter is sent to generate responses in Spanish or English based on the app's language setting.

---

## 6. AI Reflections

Generates personalized spiritual guidance based on a user-selected goal.

### Spiritual Goals
Users choose from 20 spiritual goals:
1. Strengthen my relationship with God
2. Improve my prayer life
3. Trust God more in difficult times
4. Find purpose and direction
5. Live with gratitude
6. Grow in spiritual wisdom
7. Overcome fear
8. Cultivate patience
9. Increase my hope
10. Love others more
11. Spiritual discipline
12. Rest in God
13. Strengthen my identity in Christ
14. Overcome sin
15. Heal past wounds
16. Self-control
17. Strengthen faith in moments of doubt
18. Live with joy
19. Increase compassion and empathy
20. Walk daily in obedience to God

### Generating a Reflection
Users either:
- Select a goal from a dropdown and tap "Generate Reflection"
- Tap "Surprise me!" which picks a random goal

The AI generates a 3-4 paragraph reflection that:
- Includes 1-2 relevant passages with full references
- Offers spiritual perspective on the selected goal
- Provides words of encouragement and hope
- Ends with a brief prayer or meditation

### Reflection Display
The generated reflection appears with paragraph breaks. The selected goal is shown above the reflection text.

Users can tap on individual paragraphs to:
- Highlight that paragraph with a color
- Save to favorites
- Copy or share that paragraph
- Get a "deeper insight" (generates an additional AI explanation)

### Reflection History
For signed-in users, generated reflections are saved. A "Recent Reflections" section shows the last 10 reflections with the goal name and date. Tapping one loads that previous reflection.

---

## 7. AI Verse Explanation

On-demand contextual explanation for any verse.

### Triggering an Explanation
In the verse action menu (shown when tapping/holding a verse), there's an "Explain" button. Tapping it sends the verse text and reference to the AI.

### Explanation Content
The AI generates a 2-3 paragraph explanation structured as:

1. **Historical context** - When this was written, who wrote it, who the audience was, what was happening at that time

2. **Theological meaning** - What this verse teaches about God, faith, or spiritual life. Key concepts and their significance.

3. **Practical application** - How to apply this teaching in daily life

### Display
The explanation appears in a modal dialog overlaying the reading view. Users can dismiss it to return to reading.

---

## 8. AI Search

Natural language search that understands user intent beyond simple keywords.

### How It Works
1. User types a natural language query like "verses about patience during trials" or "what does God say about fear"
2. The AI extracts 3-5 relevant keywords
3. The database is searched using those keywords
4. Results show matching verses with their references

### Results Display
Each result shows:
- Book name, chapter number, verse number
- The full verse text

The extracted keywords are displayed to show users what terms were searched.

### Fallback
If the AI can't extract keywords, the original query is used as-is for the search.

---

## 9. AI Usage Limits

Free users have monthly limits on AI features.

### Limit Structure
- **5 AI chat messages per month** (free tier)
- **5 AI reflections per month** (free tier)
- Limits reset on the 1st of each month
- Limits are tracked separately for chat vs. reflections

### Usage Tracking
For signed-in users, usage is tracked by user ID. For anonymous users, a randomly generated anonymous ID is stored in localStorage and used for tracking.

### Usage Display
The AI Chat and AI Reflection pages show a banner: "X of 5 free messages used this month" (or reflections).

For premium subscribers, the banner shows "Unlimited Access" with a sparkle icon.

### Limit Reached State
When a user reaches their limit:
- A paywall card appears explaining the limit
- The input field is disabled with "Limit reached" placeholder
- Quick topic buttons are grayed out and non-clickable
- An "Upgrade to AI Coach" button links to subscription settings

---

## 10. Reading Plans

Structured multi-day reading programs.

### Plan Library
The Reading Plans page shows available plans as cards. Each card displays:
- Plan title
- Short description (1-2 sentences)
- Duration (e.g., "30 days", "7 days")
- Category label (Beginner, Thematic, Seasonal)
- Cover image (optional)

### Available Plans
Example plans (agent creates appropriate plans for the configured religious text):
1. **30-Day Beginner Plan** - Foundational passages for new readers
2. **Growing in Faith** (14 days) - Strengthening faith
3. **Hope in Hard Times** (7 days) - Comfort during difficulties
4. **Overcoming Anxiety** (7 days) - Peace amid worry
5. **Healthy Relationships** (14 days) - Relationship principles from the text
6. **Seasonal/Holiday Plans** - Plans tied to religious observances
7. **Thematic Studies** - Deep dives into specific topics

### Plan Structure
Each plan consists of daily readings. Each day includes:
- Day number and title
- Assigned passages (specific chapters or verse ranges)
- A reflection/devotional text
- Optional quiz questions

### Starting a Plan
Tapping "Start Plan" adds the plan to the user's active plans. Day 1 becomes immediately accessible.

### Progress Tracking
The plan detail page shows:
- A progress bar (e.g., "40% complete")
- "Day X of Y" indicator
- Checkmarks on completed days
- The current day highlighted

### Completing a Day
After reading the assigned passages, users tap "Mark Complete" to record that day as done. The app then shows the next day's content.

---

## 11. Quizzes

Knowledge tests tied to reading plan days.

### Quiz Format
Each quiz has multiple-choice questions with 4 answer options. Questions test:
- **Factual** - Specific details from the reading (e.g., "How many days did it rain?")
- **Theological** - Understanding of concepts (e.g., "What does this passage teach about...")
- **Application** - Practical understanding (e.g., "Which scenario best applies this teaching?")

### Quiz Flow
Questions appear one at a time. Users select an answer and see immediate feedback:
- Correct: Green highlight with checkmark
- Incorrect: Red highlight with X, plus the correct answer revealed

Each answer shows an explanation with a relevant verse reference.

### Quiz Results
After the last question, users see their score (e.g., "7/10 - 70%"). Results are saved so users can see their quiz history and best scores.

---

## 12. Daily Verse

A featured verse displayed on the home screen each day.

### Display
The Daily Verse appears as a prominent card with:
- A beautiful background image (rotates through a set)
- The verse text in large, readable typography
- The book/chapter/verse reference below
- The current date

### Actions
Buttons on the daily verse card allow users to:
- Read the verse in full context (navigates to that chapter)
- Share the verse
- Ask the AI about this verse (opens AI Chat with the verse as context)
- Get an AI reflection on this verse

---

## 13. Search

Standard keyword search through verse text.

### Search Input
A search bar accepts text input. Below it, quick topic tags provide common searches: Love, Peace, Faith, Prayer, Hope, Forgiveness.

### Search Results
Results show verses that contain the search terms. Each result displays the book name, chapter, verse, and the full verse text with matching terms potentially highlighted.

Tapping a result navigates to that verse in the reading view.

---

## 14. Sharing

Share verses with others via native sharing or clipboard.

### Share Format
When sharing a verse, the formatted text is:
```
[Book Chapter:Verse]
"Verse text here."
```

### Share Method
If the device supports Web Share API (native sharing), that's used. Otherwise, the text is copied to clipboard with a toast notification confirming the copy.

---

## 15. Theme

Light and dark color schemes.

### Theme Options
- **Light mode** - Bright background, dark text
- **Dark mode** - Dark background, light text
- **System** - Follows device preference

### Persistence
The selected theme is saved to localStorage and applied on app load.

---

## 16. Language

Multilingual interface.

### What Changes
- All UI labels, buttons, and navigation text
- AI prompts are sent with the language parameter so AI responds in the correct language
- Dates are formatted according to locale

---

## 17. Authentication

User accounts for data sync and premium features.

### Sign In Options
- Email and password registration/login
- Anonymous guest mode (limited features, data stored locally only)

### What Syncs for Signed-In Users
- Highlights, bookmarks, and notes
- AI chat and reflection history
- Reading plan progress
- Quiz results
- Preferences

### Anonymous Limitations
Anonymous users:
- Can read and use basic features
- Have AI usage tracked via localStorage anonymous ID
- Cannot sync data across devices
- See prompts to create an account for sync

---

## 18. Subscription / Premium (Optional Placeholder)

Monetization for unlimited AI features.

### Free Tier
- Full reading access
- Highlights, bookmarks, notes
- Reading plans and quizzes
- Limited AI (5 chats + 5 reflections per month)

### Premium (AI Coach) - $4.99/month
- Unlimited AI chat
- Unlimited AI reflections
- Unlimited AI verse explanations

### Subscription Flow
When limit is reached, users see an upgrade card. Tapping "Upgrade" goes to subscription settings where Stripe Checkout handles payment.

---

## Features NOT Included

Based on user requirements, these Veritas AI features are excluded:
- Analytics dashboard and event tracking
- Admin role system and admin pages
- File upload functionality
