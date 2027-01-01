---
title: The Monty Hall Problem
date: April 18, 2025
description: An intuitive explanation for why switching doors improves your odds.
---

# Why this problem keeps fooling me

My System 1 fails me on this problem. Every time I come back to it, I have to reason it through deliberately.

# The rules of the game

There are three doors: one hides a car and two hide goats. You choose a door. Monty knows what is behind every door, always opens a different door to reveal a goat, and always offers you the chance to switch to the one remaining closed door.

Those rules matter. Monty does not open a door at random and happen to reveal a goat; he knows where the car is and chooses a goat door.

:::montygame
:::

:::montyhost
:::

# The short explanation

When you choose, your door has a one-third chance of hiding the car. The other two doors together have a two-thirds chance.

Monty then opens one of those other doors and shows a goat. If your first choice was the car, switching loses. If your first choice was a goat, Monty is forced to open the other goat door, so switching wins.

You start with a goat two-thirds of the time. In those cases, switching wins. So the strategy of always switching wins two-thirds of the time; staying wins one-third.

# The longer explanation

It helps to think about what Monty can do in each case:

- **You chose the car** — this happens one-third of the time. Monty can open either of the two goat doors. Switching takes you to the other goat, so you lose.
- **You chose a goat** — this happens two-thirds of the time. Monty has only one door he can open: the other goat. The remaining closed door hides the car, so switching wins.

The key is whether your first choice was right. It is right in one-third of games and wrong in two-thirds. Since switching wins whenever that first choice was wrong, the switching strategy wins two-thirds of the time.

# The 100-door version

Imagine 100 doors: one hides a car and 99 hide goats. You choose one door. Your chance of having picked the car is one percent; the other 99 doors together have a 99 percent chance.

Monty, who knows where the car is, opens 98 goat doors among the ones you did not choose. Now only your door and one other door are closed. If your original choice was the car, switching loses. But in the 99 percent of cases when you first chose a goat, Monty has to leave the car door closed. Switching wins.

The large example makes the same logic easier to feel: your first pick is very likely wrong, and Monty's informed reveal points you toward the remaining door.
