---
title: Inside an AI Agent’s Head: How It Thinks Before It Acts
date: 2026-12-25
series: Agent Notes #2
summary: Salt, soy sauce and a dead end: what Stanford’s CS329Z taught me about how agents reason
image: /assets/inside-an-ai-agents-head-card.png
imageAlt: An agent thinks, acts on its world and watches what comes back: a language model with reasoning, memory and tools, acting on an environment
draft: false
---

Earlier this week I wrote about where agents came from. Next, the lecture opened the box and showed what sits inside one, and the part that held my attention longest was the agent’s habit of thinking before it acts.

## Five parts, one loop

The course draws an agent as five pieces working together. There is a language model at the centre doing the thinking, a layer of planning and reasoning where it works out its next move, a memory that holds what has happened so far, a set of tools it can reach for, and an environment, the real place it acts in, which could be a browser, a desktop, a phone app or a database.

The agent acts on that environment, watches what comes back, and goes round again. When I explain agents to founders, this loop is the picture I want them to leave with, because every design decision I make for a client sits somewhere on it.

![An agent thinks, acts on its world and watches what comes back](/assets/agent-anatomy-diagram.png)

## Why thinking helps

The example in the lecture that made this click for me was about cooking. Imagine an agent making a dish, and it notices the salt has run out. If it only maps what it sees to what it does, it has nothing useful to say: it sees a cabinet and a table, and it turns right.

Give it a moment to reason, and the same situation becomes something it can work with. The dish should be savoury, salt is gone, soy sauce would do the job, and the soy sauce lives in the cabinet on the right. Now turning right means something, and opening the cabinet is the obvious next step.

I loved this because it is exactly what happens in my mom’s kitchen, and it explains in one small scene why reasoning makes agents better at handling situations they have never seen before, and better at doing what we actually meant.

## Thinking alone can still go wrong

The next example was a trivia question about which device, besides the Apple Remote, can control the program the Apple Remote was originally built for. A model that only reasons, without looking anything up, talks itself confidently into the wrong answer.

An agent that reasons and acts in turns does something much more human. It searches for the Apple Remote, learns it was made for a program called Front Row, searches for Front Row, hits a dead end, adjusts its search, and finally finds that keyboard function keys can control it. This pattern of thought, action and observation is called ReAct, and the lecture showed that it helps reduce the confident made-up answers that reasoning alone tends to produce.

> **ReAct (Reason + Act):** the agent thinks about what it needs, takes one action, reads what comes back, and repeats until it has the answer.

![ReAct: think, act, look, and repeat until the answer is found](/assets/react-loop-diagram.png)

That dead end in the middle is my favourite part. The agent fails, notices, and tries again, and that small recovery is what separates a system that guesses from a system you can trust with real work.

## Agents that check themselves

The lecture then walked through a few ways agents can improve their own thinking, and each one felt like a habit good people already have.

1. **Self-consistency.** The model works through the same problem several times along different paths and then goes with the answer it reaches most often, the way you might double-check a sum by doing it again a different way.
2. **Reflexion.** After a failed attempt, the agent writes itself a short note explaining what went wrong and carries that note into its next try, so long, messy failures get distilled into small hints for the future. I find this very moving, because it is how most of us learn anything worth knowing.
3. **Multi-agent debate.** Several agents work on the same problem and refine their answers by listening to each other.
4. **An orchestrator.** One lead agent breaks a big task into pieces and hands each piece to a specialist, then brings their work together.

The last two are close to home for me, because Poetcraft, the research project and app I’m building with the poet Annie Finch, uses both together: several agents work on the problem, and an orchestrator coordinates them and brings their work into one result.

> **Reflexion:** fail, write yourself a note about why, and try again with that note in hand.

## What this means if you want one built

When a company asks me for an agent, these ideas shape the very first conversations. How much should it think before it acts? Should it be allowed to look things up, and where? Should it review its own work, or should a second agent do that? These are design choices, and getting them right early is much cheaper than discovering them after launch.

Next week: how agents remember, and how they learn to reach for the right tool.

---

*This post draws on the agent architecture section of Lecture 1 of Stanford’s CS329Z: Engineering AI Agents, “Intro to Agentic Systems,” by Diyi Yang, Michael Ryan and John Yang. The retelling, and any mistakes in it, are mine.*
