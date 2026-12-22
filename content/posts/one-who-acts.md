---
title: One Who Acts: What the History of AI Agents Taught Me
date: 2026-12-21
series: Agent Notes #1
summary: From a fifteenth-century Latin word to the agents I build today, a story I heard in my first week of Stanford’s CS329Z
image: /assets/one-who-acts-card.png
imageAlt: One Who Acts: What the History of AI Agents Taught Me, with a diagram of agents in five chapters
draft: false
---

I have started Stanford’s CS329Z, *Engineering AI Agents*, and the part of the first lecture that stayed with me was a short fifteen minutes on where agents came from.

I build AI systems for a living, so I walked in thinking I knew what an agent was. By the end of that history section I realised I had only ever known the latest chapter of a much longer story, one that started with a single word and took the better part of fifty years to become the thing I now open my laptop to build every morning.

This is that story as I heard it, with the little moments where it caught me personally.

![An agent has always been one who notices and acts: the story of agents in five chapters](/assets/agent-history-diagram.png)

Each chapter gave agents a little more of the world to notice, while the heart of the idea stayed exactly where it began.

## It begins with a word

The lecture opened the history with etymology, which is the poet in me’s favourite way into anything. “Agent” comes from the Latin *agens*, one who acts. I sat with that for a moment, because it is such a human phrase, and it says everything the field would spend decades trying to build: something that does more than answer, something that moves.

## Agents as an idea

In the early days an agent lived mostly on paper. Researchers imagined computation as a crowd of small actors passing messages to one another, each deciding for itself what to do with what it received. Soon after, they imagined agents that could negotiate work among themselves, one announcing a task and the others bidding to take it on.

I laughed a little at that one, because I am in the middle of setting myself up as a freelancer, and here was a description of a freelance marketplace written by computer scientists long before any of us had one on our phones.

Then Marvin Minsky proposed that the mind itself might be a society of many small agents, none of them clever alone, whose cooperation adds up to intelligence. That idea felt familiar to me from a completely different direction, since every poem I write feels like a conversation between several voices in me that rarely agree, and the poem is whatever they manage to say together.

## Agents get a definition

Next came the years when people tried to pin the word down. One definition described agents as autonomous, able to work with others, quick to react to what changes around them, and willing to take initiative. The textbook definition that most computer science students meet was even simpler: an agent is anything that perceives its world through sensors and acts on it through actuators.

This was the moment in the lecture where something clicked for me. Strip away everything, and an agent only ever needed two abilities, to notice and to act. Every agent I have built for a client still rests on that pair.

## Agents learn by playing

Then agents started learning from experience. The picture here is a loop: the agent looks at its situation, does something, sees what happened and whether it helped, and goes round again, getting a little better each time. Agents built this way famously taught themselves to play video games from nothing but the pixels on the screen.

What struck me is how brilliant and how lonely those agents were. They could master their one game and knew nothing at all outside it, because the only world they could perceive was the one they had been trained inside.

## Agents learn to read

The last chapter is the one I have lived through as an engineer. Language models arrived, and suddenly an agent could read the world in the same words we use: instructions, documents, emails, search results. Researchers began pairing these models with tools, so the model could decide when to search, when to calculate, when to look something up, and then think about what it found before taking its next step.

Within a few months the idea spilled out of research papers and into the hands of developers everywhere, with open experiments that gave a model a goal and let it plan and act on its own. Anyone working in tech that season will remember the excitement and the chaos of it, and the lecture closed this part by showing how quickly both the models and the agents built on them have kept improving since.

## What I’m taking from it

When I put the chapters side by side, the story is one of agents slowly gaining a world. First they were an idea, then a definition, then a learner trapped inside a single game, and finally something that can read the same messy, wordy world that we live and work in. The core never changed, because an agent is still one who notices and acts, and what grew around that core is how much of the world it can notice and how many ways it has to act.

That changes how I talk about my own work. When a software company asks me to build them an AI agent, they are asking for the newest chapter of this long story, an agent that can read their product, their documents and their customers’ requests and then actually do something useful with them. Knowing where the idea came from helps me ask the right first question, which is always: what should this agent be able to notice, and what should it be allowed to do?

I am going to keep writing as I move through the course, one lesson at a time, so if you are curious about agents or thinking about having one built for your product, you are very welcome to follow along.

---

*This post draws on the history section of Lecture 1 of Stanford’s CS329Z: Engineering AI Agents, “Intro to Agentic Systems,” by Diyi Yang, Michael Ryan and John Yang. The retelling, and any mistakes in it, are mine.*
