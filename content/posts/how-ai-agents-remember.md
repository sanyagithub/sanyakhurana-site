---
title: How AI Agents Remember, and How They Reach for Tools
date: 2026-12-29
series: Agent Notes #3
summary: A diary, a notebook and a recipe box: how AI agents remember, and how to choose the right memory for your business
description: What I learned in Stanford’s CS329Z about agent memory (experiences, knowledge and skills) and how agents learn to use tools, with what each means for real business processes.
tags: AI agents, agent memory, tool use, CS329Z
image: /assets/how-ai-agents-remember-card.png
imageAlt: How AI Agents Remember, with three kinds of memory: experiences (the diary), knowledge (the notebook of facts) and skills (the recipe box)
draft: false
---

Last week was about how agents think. This week is about the two parts that turn a clever model into something that can actually help you over time: what it remembers, and what it can reach for.

## Why an agent needs a memory

A language model can only hold so much in front of it at once, a working space the field calls the **context window**. An agent that works for days or weeks sees far more than that window can hold, and even if it could hold everything, finding the one thing that matters in a huge pile of history would still be hard.

The lecture showed this through generative agents, little simulated characters who live in a small town, have conversations, plan their days and remember each other. Watching them, the need for memory becomes obvious, because a character who forgets yesterday cannot have a relationship with anyone.

## Three kinds of remembering

The part that changed how I think was the way the course sorts memory, borrowing from how human long-term memory works.

1. **Memory of experiences: the diary.** The agent keeps adding what happened, moment by moment, and later pulls back the moments that seem most relevant to what it is doing now.

   *Who needs it most:* teams whose work is a long relationship, such as customer support, sales or account management. Every conversation builds on the last one, so an agent that remembers last week’s complaint or last month’s promise can pick up exactly where a person left off.
2. **Memory of knowledge: the notebook of facts.** The agent looks back over what it has seen, reasons about it, writes down what it has learned, and retrieves those facts when they are needed.

   *Who needs it most:* research institutes, legal teams, publishers and policy groups. A researcher cares far more about what is true than about what happened in yesterday’s chat, so their agent is built around facts drawn from papers, reports and archives, with each answer traced back to its source.
3. **Memory of skills: the recipe box.** The lecture showed an agent in Minecraft that saves each skill it figures out as a small piece of code, so the next time it needs to build or find something, it looks up the skill it already has.

   *Who needs it most:* operations and finance teams that run the same processes again and again, such as onboarding a new customer, reconciling invoices or preparing a monthly report. Once the agent has worked out a process that works, it saves it and follows it reliably every time.

> **Worth remembering:** experiences are what happened, knowledge is what is true, and skills are how to do things.

![Three kinds of memory: what happened, what is true, how to do it](/assets/three-kinds-of-memory-diagram.png)

Most of my own client work lives in that second kind, building systems that search a company’s documents and answer from what they find. Seeing it placed beside the other two made me realise how often a client actually needs **a mix of all three**, an agent that knows their business, remembers its past conversations with a customer, and gets better at the tasks it repeats.

## Learning to reach for a tool

The second half of this section was about tools, and it started with a lovely idea from a paper called **Toolformer**: a model that teaches itself when a tool would help. It learns four things:

1. **Which tool** to call
2. **When** to call it
3. **What to hand over** to the tool
4. **How to fold the answer back** into what it is saying

The tools in that paper were the everyday kind, a calculator, a search engine, a question-answering system, a translator and a calendar.

![The model learns when a tool helps, then uses what it returns](/assets/tool-use-diagram.png)

Then came **Gorilla**, a model connected to a very large collection of software interfaces, learning to pick the right one from thousands and call it correctly.

What struck me is how ordinary the human version of this is. Nobody does long division in their head when a calculator is on the desk, and nobody guesses a date when the calendar is open. An agent that knows when to stop and reach for a tool is simply behaving the way a sensible colleague would.

## Putting the skeleton together

By the end of the section, the five parts from last week had filled in. A language model at the centre, reasoning and planning around it, memory holding experiences, knowledge and skills, tools it can reach for, and an environment it acts in and learns from.

When I design an agent for a software company now, I find myself asking two questions early on:

1. **What does this agent need to remember**, and in which of those three ways?
2. **Which tools should it be allowed to reach for**, and when should it leave them alone?

Next week: why many of the best AI products are built as systems, and the question I think every founder should ask before they ask for an agent.

---

*This post draws on the agent architecture section of Lecture 1 of Stanford’s CS329Z: Engineering AI Agents, “Intro to Agentic Systems,” by Diyi Yang, Michael Ryan and John Yang. The retelling, and any mistakes in it, are mine.*
