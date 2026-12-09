PRD: Roast My Coffee (working title)
TL;DR

A public, no-signup web app where you type your coffee order and an AI roasts you with a personality title and a shareable, vintage-poster-style card. Built to be funny, screenshot-able, and spreadable.

1. Goal
Make people laugh in under 10 seconds
Make them want to screenshot and share the result
Ship a v1 in a weekend
2. Who it's for

Anyone who drinks coffee and has a phone. Mostly Indian social media users first, so the humour leans relatable to that crowd.

3. The core flow (the whole product in 4 steps)
Land on the page
Type or pick a coffee order
Choose a roast level: Gentle, Medium, or Well Done
Get the roast, a personality title, and a card to save and share
4. Features

MVP (v1)

Order input: free text plus quick-pick chips (Americano, Latte, Cold Brew, etc.)
Roast level selector (3 levels)
AI-generated roast (2 to 4 lines) plus a personality title
Shareable card download as an image
"Roast again" button
Mobile first layout

Later (v2+)

Coffee Snob Score out of 10
Café-specific jokes
Roast a friend's order via a link
Hall of Fame of funniest roasts
Hindi and Hinglish roast mode

Not doing in v1

Accounts or logins
Database
Payments
5. Roast rules (the voice)
Funny about the order, never about the person's body, religion, caste, gender, or region
Short, punchy, specific to the order
Always end the roast with a twist or a callback
Personality title is 2 to 4 words ("The Low-Maintenance Mystery")
Test case we already love: Americano, no sugar, iced or hot
6. Design direction

Vibe: vintage café poster meets risograph print meets old matchbox label. Loud, artistic, never bland.

Colours: cream paper background, tomato red, mustard yellow, hot pink, teal, deep coffee brown for text. Bright and clashing on purpose.
Type: chunky vintage display font for headlines (think Shrikhand or Abril Fatface), a typewriter or mono font for body text
Texture: paper grain, halftone dots, slightly misaligned print "offset" shadows
Details: stamps, ribbons, starbursts, hand-drawn coffee cup doodles, tilted stickers
Motion: a cup that steams, letters that wobble in, a stamp slam when the roast lands
Share card: looks like a vintage coffee-sack label or a "Wanted" poster with the roast and title on it
7. Tech (simple on purpose)
Front end: a single-page site, plain HTML, CSS and JS (or React if you prefer)
Backend: one small serverless function that holds the API key and calls the AI
Hosting: a free tier host like Vercel or Netlify
Card export: render the card in the browser and save as PNG
8. Safety and cost
API key lives only in the serverless function, never in the page code
Rate limit per visitor (for example 5 roasts per hour) so a viral day doesn't drain your wallet
Input length cap and basic filtering, plus instructions that stop people hijacking the AI with weird prompts
Use a small, cheap model, so each roast costs a fraction of a rupee
Set a hard monthly spend limit in the AI provider dashboard
9. Success looks like
A first-time visitor gets a roast in under 10 seconds
At least 1 in 5 people download or share the card
Zero surprise API bills
10. Milestones (each one is a visible win)
Step	What you see	Rough time
1	Styled page with input and a fake roast	1 to 2 hrs
2	Real AI roast working locally	1 hr
3	Key hidden in a serverless function plus rate limit	1 hr
4	Shareable card	1 to 2 hrs
5	Live on a public link	30 min