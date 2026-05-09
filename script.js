/* global document */

const SUITS = ["♠", "♥", "♦", "♣"];
const RANKS = [
  { label: "A", value: 11 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4", value: 4 },
  { label: "5", value: 5 },
  { label: "6", value: 6 },
  { label: "7", value: 7 },
  { label: "8", value: 8 },
  { label: "9", value: 9 },
  { label: "10", value: 10 },
  { label: "J", value: 10 },
  { label: "Q", value: 10 },
  { label: "K", value: 10 }
];

const state = {
  deck: [],
  playerHand: [],
  dealerHand: [],
  roundOver: false,
  hasStarted: false
};

const elements = {
  statusMessage: document.getElementById("statusMessage"),
  dealerCards: document.getElementById("dealerCards"),
  playerCards: document.getElementById("playerCards"),
  dealerScore: document.getElementById("dealerScore"),
  playerScore: document.getElementById("playerScore"),
  startBtn: document.getElementById("startBtn"),
  hitBtn: document.getElementById("hitBtn"),
  standBtn: document.getElementById("standBtn")
};

elements.startBtn.addEventListener("click", startGame);
elements.hitBtn.addEventListener("click", playerHit);
elements.standBtn.addEventListener("click", playerStand);

function createDeck() {
  const deck = [];

  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        suit,
        label: rank.label,
        value: rank.value
      });
    }
  }

  return deck;
}

function shuffleDeck(deck) {
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
}

function drawCard(hand) {
  if (state.deck.length === 0) {
    state.deck = createDeck();
    shuffleDeck(state.deck);
  }

  hand.push(state.deck.pop());
}

function getHandValue(hand) {
  let total = 0;
  let aces = 0;

  for (const card of hand) {
    total += card.value;
    if (card.label === "A") {
      aces += 1;
    }
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return total;
}

function renderHand(container, hand) {
  container.innerHTML = "";

  for (const card of hand) {
    const cardElement = document.createElement("div");
    cardElement.className = "card";
    if (card.suit === "♥" || card.suit === "♦") {
      cardElement.classList.add("red");
    }
    cardElement.textContent = `${card.label}${card.suit}`;
    container.append(cardElement);
  }
}

function render() {
  renderHand(elements.playerCards, state.playerHand);
  renderHand(elements.dealerCards, state.dealerHand);

  elements.playerScore.textContent = String(getHandValue(state.playerHand));
  elements.dealerScore.textContent = String(getHandValue(state.dealerHand));
}

function setControls({ playing }) {
  elements.hitBtn.disabled = !playing;
  elements.standBtn.disabled = !playing;
  elements.startBtn.textContent = state.hasStarted ? "New Game" : "Start Game";
}

function startGame() {
  state.hasStarted = true;
  state.roundOver = false;
  state.deck = createDeck();
  shuffleDeck(state.deck);
  state.playerHand = [];
  state.dealerHand = [];

  drawCard(state.playerHand);
  drawCard(state.dealerHand);
  drawCard(state.playerHand);
  drawCard(state.dealerHand);

  render();
  setControls({ playing: true });

  const playerValue = getHandValue(state.playerHand);
  const dealerValue = getHandValue(state.dealerHand);

  if (playerValue === 21 && dealerValue === 21) {
    endRound("Both have Blackjack. Push!");
    return;
  }

  if (playerValue === 21) {
    endRound("Blackjack! You win!");
    return;
  }

  if (dealerValue === 21) {
    endRound("Dealer has Blackjack. You lose.");
    return;
  }

  elements.statusMessage.textContent = "Your turn: Hit or Stand.";
}

function playerHit() {
  if (state.roundOver) {
    return;
  }

  drawCard(state.playerHand);
  render();

  const playerValue = getHandValue(state.playerHand);
  if (playerValue > 21) {
    endRound("Bust! You lose.");
  } else if (playerValue === 21) {
    playerStand();
  } else {
    elements.statusMessage.textContent = "Your turn: Hit or Stand.";
  }
}

function playerStand() {
  if (state.roundOver) {
    return;
  }

  elements.statusMessage.textContent = "Dealer's turn...";

  while (getHandValue(state.dealerHand) < 17) {
    drawCard(state.dealerHand);
  }

  render();

  const playerValue = getHandValue(state.playerHand);
  const dealerValue = getHandValue(state.dealerHand);

  if (dealerValue > 21) {
    endRound("Dealer busts! You win!");
    return;
  }

  if (dealerValue > playerValue) {
    endRound("Dealer wins.");
  } else if (dealerValue < playerValue) {
    endRound("You win!");
  } else {
    endRound("Push (tie).");
  }
}

function endRound(message) {
  state.roundOver = true;
  elements.statusMessage.textContent = message;
  setControls({ playing: false });
}
