---
title: Workflow or Agent? The Question That Comes Before Building
date: 2027-01-01
series: Agent Notes #4
summary: Before you ask for an AI agent, ask who should decide the steps
description: What I learned in Stanford’s CS329Z about compound AI systems: the three layers of agent engineering, workflows versus agents, RAG, tool calls and MCP, explained for founders.
tags: AI agents, compound AI systems, RAG, MCP, CS329Z
image: /assets/workflow-or-agent-card.png
imageAlt: Workflow or Agent? In a workflow the code fixes the steps. In an agent the model looks, chooses and acts, and looks again until it is done
draft: false
---

The last two posts were about what sits inside a single agent. This week the lecture zoomed out, and the short section on compound AI systems gave me the clearest question I now carry into every first call with a client.

## Three layers of the work

The course splits agent engineering into three layers, and I liked how plainly it put them:

- **The system:** how the pieces are designed and connected.
- **The data:** the examples, demonstrations and context the system learns from or works with.
- **The evals:** how you test whether it works, along with the measure you decide to call success.

![Three layers of agent engineering, and the two people forget](/assets/three-layers-diagram.png)

When founders picture an AI product, they usually picture only the first layer. The other two are where most of the quiet, unglamorous work happens, and where most projects succeed or stall.

## Who decides the steps?

This was the idea that stayed with me most. Both workflows and agents are **compound AI systems**, meaning a language model working together with other components. The difference lies in **who decides what happens next**.

**In a workflow, the code fixes the steps.** The model does its part at each stage, and the path from start to finish is written in advance. One example in the lecture was a coding system that generates a huge number of possible solutions to a problem and then filters and scores them to find the best one, with every stage of that process decided by its designers.

**In an agent, the model decides the steps.** It looks at the situation, chooses what to do, sees what happened, and chooses again.

![Workflow or agent: who decides what happens next?](/assets/workflow-vs-agent-diagram.png)

I find this question incredibly useful with clients, because many teams who ask me for an agent are really describing a process they already understand step by step. For them, a well-built workflow is faster to ship, cheaper to run and much easier to explain when something goes wrong. Agents earn their place when the path genuinely changes from one case to the next.

Here is how that plays out in the kinds of processes my clients bring me:

- **A workflow fits:** an operations team processing invoices, a finance team preparing the same monthly report, or a customer success team onboarding every new account through the same five steps. The path is known, so the code can hold it.
- **An agent fits:** a research team asking open questions of hundreds of papers, where each answer points somewhere new, or a support team handling messy customer problems that rarely look the same twice. The path changes every time, so the model needs to choose it.

## The pieces these systems are made from

The lecture then went through a few building blocks that show up in almost every system I build.

**Retrieval-augmented generation (RAG).** This one is close to my heart, since it is most of what I do. The system first searches your own documents for the information that matters, then adds what it found to the question, and only then lets the model answer, so the answer rests on your facts. A research institute asking questions of its archive of reports, or a legal team searching its past contracts, is a typical example.

![RAG: the answer rests on your own documents](/assets/rag-diagram.png)

**A tool call, step by step.** I loved how carefully the course slowed this down:

1. **Choose a tool** from the ones the model has been shown.
2. **Fill in the details** the tool needs, taken from the task.
3. **Check** those details before anything runs.
4. **Run it safely** in a contained space, and send the result back for the model to read.

The example was as simple as asking what is inside a file: the model picks the file-reading tool, names the file, the request is checked, and the file’s contents come back.

![Every tool call is checked before it runs](/assets/tool-call-diagram.png)

**A shared way to plug in tools.** The section closed on the Model Context Protocol (MCP), a common standard for connecting AI applications to the tools and data they use. For a business, this matters because tools built once can be connected to many AI systems, much like a single plug that fits many sockets.

## What I’m taking from it

If you are thinking about adding AI to your product, the most valuable thing I can offer before writing any code is help answering one question honestly: does your problem need something that decides its own steps, or does it need a dependable sequence that runs the same way every time? The answer shapes your cost, your timeline and how much you can trust what you ship.

Next week, the last post from this lecture: the hard parts of building agents, the ones that rarely appear in demos.

---

*This post draws on the compound AI systems section of Lecture 1 of Stanford’s CS329Z: Engineering AI Agents, “Intro to Agentic Systems,” by Diyi Yang, Michael Ryan and John Yang. The retelling, and any mistakes in it, are mine.*
