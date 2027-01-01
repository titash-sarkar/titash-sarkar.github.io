(() => {
  document.querySelectorAll('[data-monty-game]').forEach((game) => {
    const doors = [...game.querySelectorAll('[data-door]')];
    const current = game.querySelector('[data-current]');
    const log = game.querySelector('[data-log]');
    const summary = game.querySelector('[data-summary]');
    const score = game.querySelector('[data-score]');
    let carDoor;
    let chosenDoor;
    let hostDoor;
    let phase = 'choose';
    let revealTimer;
    let flipTimer;
    let promptTimer;
    let outcomeTimer;
    const totals = { stay: 0, stayWins: 0, switch: 0, switchWins: 0 };

    const paintDoor = (index, prize, state = '') => {
      const door = doors[index];
      const prizeElement = door.querySelector('.monty-door-prize');
      if (prize === 'Goat' || prize === 'Car') {
        const illustration = document.createElement('img');
        illustration.src = `../assets/${prize.toLowerCase()}.svg`;
        illustration.alt = prize;
        illustration.className = `monty-${prize.toLowerCase()}`;
        prizeElement.replaceChildren(illustration);
      } else {
        prizeElement.textContent = prize;
      }
      door.classList.toggle('is-picked', state === 'picked');
      door.classList.toggle('is-revealed', state === 'revealed');
    };

    const appendMessage = (message) => {
      const entry = document.createElement('p');
      entry.className = 'monty-message';
      entry.textContent = message;
      log.append(entry);
      log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
    };

    const say = (message) => {
      current.textContent = message;
      appendMessage(message);
    };

    const showThinking = () => {
      current.replaceChildren(document.createTextNode('Monty is choosing a door'));
      const ellipsis = document.createElement('span');
      ellipsis.className = 'monty-ellipsis';
      ellipsis.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 3; i += 1) {
        const dot = document.createElement('span');
        dot.textContent = '.';
        ellipsis.append(dot);
      }
      current.append(ellipsis);
    };

    const startRound = (focusFirstDoor = false) => {
      window.clearTimeout(revealTimer);
      window.clearTimeout(flipTimer);
      window.clearTimeout(promptTimer);
      window.clearTimeout(outcomeTimer);
      phase = 'choose';
      carDoor = Math.floor(Math.random() * doors.length);
      chosenDoor = undefined;
      hostDoor = undefined;
      summary.hidden = true;
      say('New round. Choose a door.');
      doors.forEach((door) => {
        door.disabled = false;
        door.setAttribute('aria-disabled', 'false');
        door.classList.remove('is-picked', 'is-revealed', 'is-switched', 'is-switch-option', 'is-flipping', 'is-win', 'is-loss');
        door.querySelector('.monty-door-prize').textContent = '';
      });
      if (focusFirstDoor) doors[0].focus({ preventScroll: true });
    };

    const chooseFirstDoor = (choice) => {
      phase = 'reveal';
      chosenDoor = choice;
      const goatDoors = doors.map((_, i) => i).filter((i) => i !== chosenDoor && i !== carDoor);
      hostDoor = goatDoors[Math.floor(Math.random() * goatDoors.length)];
      doors.forEach((door, i) => {
        if (i === chosenDoor) paintDoor(i, '', 'picked');
        door.disabled = true;
        door.setAttribute('aria-disabled', 'true');
      });
      appendMessage(`You picked Door ${chosenDoor + 1}.`);
      current.textContent = `You picked Door ${chosenDoor + 1}.`;
      appendMessage('Monty is choosing a door…');
      showThinking();
      revealTimer = window.setTimeout(() => {
        current.textContent = 'Monty is opening a door…';
        doors[hostDoor].classList.add('is-flipping');
        flipTimer = window.setTimeout(() => {
          doors[hostDoor].classList.remove('is-flipping');
          paintDoor(hostDoor, 'Goat', 'revealed');
          current.textContent = `Monty opens Door ${hostDoor + 1}: a goat.`;
          appendMessage(`Monty opens Door ${hostDoor + 1}: a goat.`);
          promptTimer = window.setTimeout(() => {
            const switchDoor = doors.findIndex((_, i) => i !== chosenDoor && i !== hostDoor);
            phase = 'respond';
            doors.forEach((door, i) => {
              const canChoose = i !== hostDoor;
              door.disabled = !canChoose;
              door.setAttribute('aria-disabled', String(!canChoose));
            });
            doors[switchDoor].classList.add('is-switch-option');
            say(`Click Door ${chosenDoor + 1} to stay, or flashing Door ${switchDoor + 1} to switch.`);
          }, 1000);
        }, 1600);
      }, 1000);
    };

    const finish = (strategy) => {
      phase = 'resolving';
      const switchDoor = doors.findIndex((_, i) => i !== chosenDoor && i !== hostDoor);
      const finalDoor = strategy === 'switch' ? switchDoor : chosenDoor;
      if (strategy === 'switch') {
        doors[chosenDoor].classList.remove('is-picked');
        doors[finalDoor].classList.remove('is-switch-option');
        doors[finalDoor].classList.add('is-switched');
        current.textContent = `You switch to Door ${finalDoor + 1}…`;
        appendMessage(`You switch to Door ${finalDoor + 1}…`);
      } else {
        current.textContent = `You stay with Door ${chosenDoor + 1}.`;
        appendMessage(`You stay with Door ${chosenDoor + 1}.`);
      }
      doors.forEach((door) => {
        door.disabled = true;
        door.setAttribute('aria-disabled', 'true');
        door.classList.remove('is-switch-option');
      });
      doors[finalDoor].classList.add('is-flipping');

      const showOutcome = () => {
        const won = finalDoor === carDoor;
        totals[strategy] += 1;
        if (won) totals[`${strategy}Wins`] += 1;
        doors[finalDoor].classList.remove('is-flipping');
        paintDoor(finalDoor, won ? 'Car' : 'Goat', strategy === 'stay' ? 'picked' : 'revealed');
        doors[finalDoor].classList.add(won ? 'is-win' : 'is-loss');
        summary.hidden = false;
        const outcome = won ? 'That door had the car. You win.' : 'That door had a goat. You lose.';
        current.textContent = outcome;
        appendMessage(outcome);
        score.textContent = `Switch: ${totals.switchWins}/${totals.switch} wins · Stay: ${totals.stayWins}/${totals.stay} wins`;
        game.querySelector('[data-next]').focus({ preventScroll: true });
      };

      outcomeTimer = window.setTimeout(showOutcome, 1600);
    };

    doors.forEach((door) => door.addEventListener('click', () => {
      const choice = Number(door.dataset.door);
      if (phase === 'choose') chooseFirstDoor(choice);
      else if (phase === 'respond' && choice !== hostDoor) finish(choice === chosenDoor ? 'stay' : 'switch');
    }));
    game.querySelector('[data-next]').addEventListener('click', () => startRound(true));
    startRound();
  });

  document.querySelectorAll('[data-monty-host]').forEach((game) => {
    const doors = [...game.querySelectorAll('[data-room-door]')];
    const prizes = [...game.querySelectorAll('[data-room-prize]')];
    const openPrizes = [...game.querySelectorAll('[data-open-prize]')];
    const current = game.querySelector('[data-host-current]');
    const annotation = game.querySelector('[data-host-annotation]');
    const log = game.querySelector('[data-host-log]');
    const summary = game.querySelector('[data-host-summary]');
    const score = game.querySelector('[data-host-score]');
    let carDoor;
    let playerDoor;
    let hostDoor;
    let phase = 'player-pick';
    let hostTimer;
    let forced = 0;
    let hadChoice = 0;

    const appendMessage = (message) => {
      const entry = document.createElement('p');
      entry.className = 'monty-message';
      entry.textContent = message;
      log.append(entry);
      log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
    };

    const say = (message) => {
      current.textContent = message;
      appendMessage(message);
    };

    const paintPrize = (element, prize) => {
      const illustration = document.createElement('img');
      illustration.src = `../assets/${prize.toLowerCase()}.svg`;
      illustration.alt = prize;
      illustration.className = `monty-${prize.toLowerCase()}`;
      element.replaceChildren(illustration);
    };

    const startSetup = (focusFirstDoor = false) => {
      phase = 'player-pick';
      window.clearTimeout(hostTimer);
      carDoor = Math.floor(Math.random() * doors.length);
      playerDoor = undefined;
      hostDoor = undefined;
      summary.hidden = true;
      annotation.hidden = true;
      annotation.textContent = '';
      say('New setup. Choose the player’s first door.');
      doors.forEach((door) => {
        door.disabled = false;
        door.setAttribute('aria-disabled', 'false');
        door.classList.remove('is-picked', 'is-revealed', 'is-switch-option', 'is-host-open', 'is-leftover', 'is-opening');
      });
      prizes.forEach((prize, i) => {
        paintPrize(prize, i === carDoor ? 'Car' : 'Goat');
        openPrizes[i].replaceChildren();
      });
      if (focusFirstDoor) doors[0].focus({ preventScroll: true });
    };

    const revealMontyView = (choice) => {
      phase = 'host-turn';
      playerDoor = choice;
      const legalDoors = doors.map((_, i) => i).filter((i) => i !== playerDoor && i !== carDoor);
      doors.forEach((door, i) => {
        door.classList.toggle('is-picked', i === playerDoor);
        const legal = legalDoors.includes(i);
        door.setAttribute('aria-disabled', 'true');
        if (legal) door.classList.add('is-switch-option');
      });
      say(`The player chose Door ${playerDoor + 1}.`);
      say('Monty is choosing a goat door…');
      const hostChoice = legalDoors[Math.floor(Math.random() * legalDoors.length)];
      hostTimer = window.setTimeout(() => openGoatDoor(hostChoice, legalDoors), 1000);
    };

    const openGoatDoor = (choice, legalDoors) => {
      phase = 'done';
      hostDoor = choice;
      doors.forEach((door) => {
        door.disabled = true;
        door.setAttribute('aria-disabled', 'true');
        door.classList.remove('is-switch-option');
      });
      doors[hostDoor].classList.add('is-host-open', 'is-opening');
      const remainingDoor = doors.findIndex((_, i) => i !== playerDoor && i !== hostDoor);
      doors[remainingDoor].classList.add('is-leftover');
      const goat = document.createElement('img');
      goat.src = '../assets/goat.svg';
      goat.alt = 'Goat';
      goat.className = 'monty-goat';
      openPrizes[hostDoor].replaceChildren(goat);
      if (playerDoor === carDoor) {
        hadChoice += 1;
        annotation.textContent = `The player picked the car. Both remaining doors hold goats, so Monty could open either one. He chose Door ${hostDoor + 1} at random.`;
        say(`Monty opens Door ${hostDoor + 1}. The player’s door has the car; the other closed door is a goat.`);
      } else {
        forced += 1;
        annotation.textContent = `The player picked a goat. Monty had only one unchosen goat door he could open: Door ${hostDoor + 1}. That leaves the car behind the other closed door.`;
        say(`Monty opens Door ${hostDoor + 1}. He had no alternative; the other closed door holds the car.`);
      }
      annotation.hidden = false;
      score.textContent = `Forced to open one door: ${forced} · Had two choices: ${hadChoice}`;
      summary.hidden = false;
      game.querySelector('[data-host-next]').focus({ preventScroll: true });
    };

    doors.forEach((door) => door.addEventListener('click', () => {
      const choice = Number(door.dataset.roomDoor);
      if (phase === 'player-pick') revealMontyView(choice);
    }));
    game.querySelector('[data-host-next]').addEventListener('click', () => startSetup(true));
    startSetup();
  });
})();
