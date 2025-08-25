
        // --- Game Configuration ---
        const SENTENCE_COUNTS = {
            2: 16,
            3: 15,
            4: 16,
            5: 20
        };
        const MIN_QUESTIONS_GLOBAL = 8; // Minimum number of questions regardless of team count
        const CARD_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; // Max labels for cards
        const SCORE_ANIMATION_DURATION = 3000; // 3 seconds for score animation
        const OVERLAY_FADE_DURATION = 300; // Milliseconds for overlay hide/show

        // --- DOM Elements ---
        const setupInterface = document.getElementById('setup-interface');
        const gamePlayInterface = document.getElementById('game-play-interface');
        const gameOverInterface = document.getElementById('game-over-interface'); // New
        const numTeamsRadios = document.querySelectorAll('input[name="numTeams"]');
        const sentencesTextarea = document.getElementById('sentences-textarea');
        const sentenceInputLabel = document.getElementById('sentence-input-label');
        const sentenceHint = document.getElementById('sentence-hint');
        const startGameButton = document.getElementById('startGameButton');
        const teamScoresContainer = document.getElementById('team-scores');
        const cardsGrid = document.getElementById('cards-grid');
        const overlay = document.getElementById('overlay');
        const overlayContent = document.getElementById('overlay-content');
        const backButton = document.getElementById('backButton');
        const fullscreenButton = document.getElementById('fullscreenButton');
        const winnerAnnouncement = document.getElementById('winner-announcement');
        const winnerText = document.getElementById('winner-text');
        const gameWrapper = document.getElementById('game-wrapper');
        const playAgainButton = document.getElementById('playAgainButton'); // New
        const quitButton = document.getElementById('quitButton'); // New

        // --- Game State Variables ---
        let numTeams = 2;
        let teams = []; // Array of { name: 'Team A', score: 0 }
        let sentences = []; // Processed sentences for the game
        let currentCardData = null; // Data for the card currently being processed
        let activeTeamIndex = 0;
        let flippedCardsCount = 0;
        let gameStarted = false;
        let audioVeryGood = null;
        let audioCooked = null;

        // --- Audio Setup (Placeholder) ---
        // IMPORTANT: Replace these placeholder URLs with actual paths to your audio files.
        // For example: 'https://yourwebsite.com/audio/veryGood.mp3' or '/audio/veryGood.mp3' if hosted locally.
        try {
            audioVeryGood = new Audio("applause.mp3"); 
            audioCooked = new Audio('loose.mp3');   
            // Add a warning if placeholder URLs are still in use
            if (audioVeryGood.src.includes('example.com') || audioCooked.src.includes('example.com')) {
                console.warn("Audio files are using placeholder URLs. Please replace 'https://example.com/...' with actual paths to your .mp3 files for audio to work.");
            }
        } catch (e) {
            console.error("Error initializing Audio objects:", e);
            console.warn("Audio playback may not work. Ensure your browser supports Audio API and that the audio file paths are correct.");
        }

        function playAudio(audioElement) {
            if (audioElement) {
                audioElement.pause(); // Stop any currently playing audio
                audioElement.currentTime = 0.5; // Rewind to start if already playing
                audioElement.play().catch(e => console.error("Error playing audio:", e));

                // Stop after 3 second (2000ms)
                setTimeout(() => {
                    audioElement.pause();
                    audioElement.currentTime = 0; // Optional: rewind after stopping
                }, 2000); 
            } else {
                console.log("Audio element not available. (Likely due to initialization error or missing file)");
            }
        }

        // --- Helper Functions ---

        /**
         * Shuffles an array in place using the Fisher-Yates (Knuth) algorithm.
         * @param {Array} array The array to shuffle.
         */
        function shuffleArray(array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]]; // Swap elements
            }
        }

        /**
         * Generates a random integer multiple of 100 within a range.
         * @param {number} min The minimum value (inclusive).
         * @param {number} max The maximum value (inclusive).
         * @returns {number} A random integer multiple of 100.
         */
        function getRandomScore() {
            const min = -8000;
            const max = 9000;
            let random = Math.floor(Math.random() * ((max - min) / 100 + 1)) * 100 + min;
            return random;
        }

        /**
         * Updates the sentence input label and hint based on selected teams.
         */
        function updateSentenceInputPrompt() {
            const requiredCount = SENTENCE_COUNTS[numTeams];
            sentenceInputLabel.textContent = `Enter ${requiredCount} sentences for ${numTeams} teams:`;
            updateSentenceHint(); // Update hint immediately
        }

        /**
         * Updates the hint message below the sentence textarea.
         */
        function updateSentenceHint() {
            const enteredSentences = sentencesTextarea.value.split('\n').filter(s => s.trim() !== '');
            const requiredCount = SENTENCE_COUNTS[numTeams];
            const currentCount = enteredSentences.length;

            if (currentCount > requiredCount) {
                sentenceHint.textContent = `You have entered ${currentCount} sentences. Only ${requiredCount} will be selected randomly.`;
                sentenceHint.style.color = '#ef4444'; // Red
            } else if (currentCount < requiredCount) {
                if (currentCount < MIN_QUESTIONS_GLOBAL) {
                    sentenceHint.textContent = `You have entered ${currentCount} sentences. At least ${MIN_QUESTIONS_GLOBAL} are required. Sentences will be repeated.`;
                    sentenceHint.style.color = '#ef4444'; // Red
                } else {
                    sentenceHint.textContent = `You have entered ${currentCount} sentences. Sentences will be repeated to reach ${requiredCount}.`;
                    sentenceHint.style.color = '#fbbf24'; // Yellow
                }
            } else {
                sentenceHint.textContent = `You have entered ${currentCount} sentences. Perfect!`;
                sentenceHint.style.color = '#4CAF50'; // Green
            }
            startGameButton.disabled = currentCount === 0; // Disable start button if no sentences
        }

        /**
         * Initializes the game state and UI for a new game.
         */
        function initializeGame() {
            console.log("initializeGame called.");
            const rawSentences = sentencesTextarea.value.split('\n').filter(s => s.trim() !== '');
            const requiredCount = SENTENCE_COUNTS[numTeams];
            let processedSentences = [];

            if (rawSentences.length >= requiredCount) {
                shuffleArray(rawSentences);
                processedSentences = rawSentences.slice(0, requiredCount);
            } else {
                processedSentences = [...rawSentences];
                while (processedSentences.length < Math.max(requiredCount, MIN_QUESTIONS_GLOBAL)) {
                    processedSentences = processedSentences.concat(rawSentences);
                }
                processedSentences = processedSentences.slice(0, Math.max(requiredCount, MIN_QUESTIONS_GLOBAL));
                shuffleArray(processedSentences);
            }
            sentences = processedSentences;
            console.log("Processed sentences length:", sentences.length);

            // Initialize teams
            teams = [];
            for (let i = 0; i < numTeams; i++) {
                teams.push({ name: `Team ${String.fromCharCode(65 + i)}`, score: 0 });
            }
            activeTeamIndex = 0;
            flippedCardsCount = 0;
            gameStarted = true;

            // Switch interfaces
            setupInterface.classList.remove('active');
            gamePlayInterface.classList.add('active');
            gameOverInterface.classList.remove('active'); // Ensure game over is hidden

            // Show control buttons
            backButton.style.display = 'block';
            fullscreenButton.style.display = 'block';

            renderTeamScores();
            renderCards();
            console.log("Cards and scores rendered.");
        }

        /**
         * Renders the team score boxes.
         */
        function renderTeamScores() {
            teamScoresContainer.innerHTML = '';
            teams.forEach((team, index) => {
                const teamBox = document.createElement('div');
                teamBox.id = `team-score-${index}`;
                teamBox.className = `team-score-box ${index === activeTeamIndex ? 'active' : ''}`;
                teamBox.innerHTML = `<span>${team.name}: </span><span class="team-score-value">${team.score}</span><span class="score-animation"></span>`;
                teamScoresContainer.appendChild(teamBox);
            });
        }

        /**
         * Renders the game cards.
         */
        function renderCards() {
            console.log("renderCards called. Number of cards to render:", sentences.length);
            cardsGrid.innerHTML = '';
            const numCards = sentences.length;

            let columns, rows;
            if (numCards === 16) {
                columns = 4;
                rows = 4;
            } else if (numCards === 20) {
                columns = 5;
                rows = 4;
            } else if (numCards === 24) {
                columns = 4; // User specified 6x4, interpreting as 4 columns, 6 rows
                rows = 6;
            } else {
                // Fallback for unexpected numbers of cards, try to make it somewhat square
                columns = Math.ceil(Math.sqrt(numCards));
                rows = Math.ceil(numCards / columns);
            }

            cardsGrid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
            cardsGrid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;


            for (let i = 0; i < numCards; i++) {
                const card = document.createElement('div');
                card.className = 'card';
                card.dataset.index = i;
                card.innerHTML = `
                    <div class="card-inner">
                        <div class="card-front">${CARD_LABELS[i]}</div>
                        <div class="card-back"></div>
                    </div>
                `;
                card.addEventListener('click', handleCardClick);
                cardsGrid.appendChild(card);
            }
            console.log("Finished rendering cards. cardsGrid.children.length:", cardsGrid.children.length);
        }

        /**
         * Handles a card click event.
         * @param {Event} event The click event.
         */
        function handleCardClick(event) {
            const cardElement = event.currentTarget;
            if (cardElement.classList.contains('flipped')) {
                return; // Do nothing if card is already flipped
            }

            // Disable clicks on all cards temporarily
            cardsGrid.querySelectorAll('.card').forEach(card => {
                card.style.pointerEvents = 'none';
            });

            const cardIndex = parseInt(cardElement.dataset.index);
            currentCardData = {
                cardElement: cardElement,
                sentence: sentences[cardIndex],
                originalIndex: cardIndex // Store original index for sentence
            };

            showOverlaySentence();
        }

        /**
         * Displays the sentence in the overlay.
         */
        function showOverlaySentence() {
            // Reset overlay background and filter to default (semi-transparent)
            overlay.classList.remove('transparent-backdrop');
            overlayContent.classList.remove('shrunk');
            overlayContent.innerHTML = `
                <p class="overlay-sentence">${currentCardData.sentence}</p>
                <p class="overlay-next-button" id="overlay-next-button">Next</p>
            `;
            overlay.classList.remove('hidden');
            document.getElementById('overlay-next-button').addEventListener('click', showOverlayOptions);
        }

        /**
         * Displays the score options (Keep, Give to all, Give to team-X) in the overlay.
         */
        function showOverlayOptions() {
            overlayContent.innerHTML = `
                <div class="option-buttons-container">
                    <button class="option-button green" data-action="keep">Keep</button>
                    <button class="option-button yellow" data-action="give-all">Give to all</button>
                    ${teams.filter((_, idx) => idx !== activeTeamIndex).map((team, idx) => `
                        <button class="option-button red" data-action="give-team" data-team-index="${teams.indexOf(team)}">Give to ${team.name}</button>
                    `).join('')}
                </div>
            `;
            overlayContent.querySelectorAll('.option-button').forEach(button => {
                button.addEventListener('click', handleOptionClick);
            });
        }

        /**
         * Handles the click on a score option button (Keep, Give to all, Give to team-X).
         * @param {Event} event The click event.
         */
        async function handleOptionClick(event) {
            const action = event.currentTarget.dataset.action;
            const targetTeamIndex = event.currentTarget.dataset.teamIndex ? parseInt(event.currentTarget.dataset.teamIndex) : null;
            const generatedScore = getRandomScore();

            // Temporarily hide overlay
            overlay.classList.add('hidden');

            // Process score update and animations
            await processScoreUpdate(action, generatedScore, targetTeamIndex);

            // After all animations/updates, show "Switch Teams" prompt
            showOverlaySwitchTeamsPrompt();
        }

        /**
         * Processes the score update based on the chosen action.
         * @param {string} action The action (keep, give-all, give-team).
         * @param {number} scoreValue The score to add.
         * @param {number|null} targetTeamIndex The index of the target team if action is 'give-team'.
         */
        async function processScoreUpdate(action, scoreValue, targetTeamIndex) {
            let teamsToAnimate = [];

            

    if (action === 'keep') {
        teams[activeTeamIndex].score += scoreValue;
        teamsToAnimate.push(activeTeamIndex);
    } else if (action === 'give-all') {
        teams.forEach((team, index) => {
            if (index !== activeTeamIndex) {
                team.score += scoreValue;
                teamsToAnimate.push(index);
            }
        });
    } else if (action === 'give-team' && targetTeamIndex !== null) {
        teams[targetTeamIndex].score += scoreValue;
        teamsToAnimate.push(targetTeamIndex);
    }

    // Start both animations simultaneously
    flipCard(currentCardData.cardElement, scoreValue);
    
  if (action === 'keep') {
    if (scoreValue >= 0) {
        playAudio(audioVeryGood);
    } else {
        playAudio(audioCooked);
    }
} else if (action === 'give-all' || (action === 'give-team' && scoreValue < 0)) {
    if (scoreValue >= 0) {
        playAudio(audioVeryGood);
    } else {
        playAudio(audioCooked);
    }
}


            
            // Animate score changes
            for (const teamIndex of teamsToAnimate) {
                const teamScoreBox = document.getElementById(`team-score-${teamIndex}`);
                if (teamScoreBox) {
                    const scoreAnimationSpan = teamScoreBox.querySelector('.score-animation');
                    scoreAnimationSpan.textContent = (scoreValue > 0 ? '+' : '') + scoreValue;
                    scoreAnimationSpan.style.color = scoreValue >= 0 ? '#4CAF50' : '#F44336';
                    scoreAnimationSpan.classList.add('show');
                    teamScoreBox.querySelector('.team-score-value').textContent = teams[teamIndex].score;
                }
            }

            // Wait for animation to complete before flipping card
            await new Promise(resolve => setTimeout(() => {
                // Remove animation class after delay
                teamsToAnimate.forEach(teamIndex => {
                    const teamScoreBox = document.getElementById(`team-score-${teamIndex}`);
                    if (teamScoreBox) {
                        teamScoreBox.querySelector('.score-animation').classList.remove('show');
                    }
                });
                resolve();
            }, SCORE_ANIMATION_DURATION)); // Wait for the full animation duration

            // Flip the card
            flipCard(currentCardData.cardElement, scoreValue);
            flippedCardsCount++;

            // Re-enable clicks on cards after flip animation
            setTimeout(() => {
                cardsGrid.querySelectorAll('.card').forEach(card => {
                    if (!card.classList.contains('flipped')) {
                        card.style.pointerEvents = 'auto';
                    }
                });
            }, 1200); // Short delay after flip to re-enable
        }

        /**
         * Flips a card and updates its content/color.
         * @param {HTMLElement} cardElement The card DOM element.
         * @param {number} scoreValue The score value to display on the back.
         */
        function flipCard(cardElement, scoreValue) {
            const cardBack = cardElement.querySelector('.card-back');
            cardBack.textContent = scoreValue;
            cardBack.classList.toggle('negative', scoreValue < 0);
            cardBack.classList.toggle('positive', scoreValue >= 0); // Add positive class for blue
            cardElement.classList.add('flipped');
        }

        /**
         * Displays the "Click 'Switch Teams' to continue" prompt in the overlay.
         */
        function showOverlaySwitchTeamsPrompt() {
            // Make overlay background transparent and remove blur
            overlay.classList.add('transparent-backdrop');
            
            overlayContent.classList.add('shrunk'); // Shrink the overlay content
            if (flippedCardsCount === sentences.length) {
                // All cards flipped, show Finish button
                overlayContent.innerHTML = `
                    <button class="game-button bg-green-500 hover:bg-green-600" id="finishGameButton">Finish</button>
                `;
                document.getElementById('finishGameButton').addEventListener('click', endGame);
            } else {
                // Changed from <p> to <button> for interactivity
                overlayContent.innerHTML = `
                    <button class="game-button bg-blue-500 hover:bg-blue-600" id="overlaySwitchTeamsButton">Click "Switch Teams" to continue</button>
                `;
                // Add event listener to the new button
                document.getElementById('overlaySwitchTeamsButton').addEventListener('click', switchTeams);
            }
            overlay.classList.remove('hidden'); // Show overlay again
        }

        /**
         * Switches the active team.
         */
        function switchTeams() {
            if (flippedCardsCount === sentences.length) {
                return; // Cannot switch if game is over
            }
            // Hide overlay if it's currently showing the "Switch Teams" prompt
            if (!overlay.classList.contains('hidden')) {
                overlay.classList.add('hidden');
            }

            // Re-enable clicks on all unflipped cards
            cardsGrid.querySelectorAll('.card').forEach(card => {
                if (!card.classList.contains('flipped')) {
                    card.style.pointerEvents = 'auto';
                }
            });

            // Update active team
            const prevActiveTeamIndex = activeTeamIndex;
            activeTeamIndex = (activeTeamIndex + 1) % teams.length;

            // Update UI for active team
            document.getElementById(`team-score-${prevActiveTeamIndex}`).classList.remove('active');
            document.getElementById(`team-score-${activeTeamIndex}`).classList.add('active');
        }

        /**
         * Ends the game and announces the winner.
         */
        function endGame() {
            overlay.classList.add('hidden'); // Hide overlay
            gameStarted = false;

            // Determine winner(s)
            let maxScore = -Infinity;
            teams.forEach(team => {
                if (team.score > maxScore) {
                    maxScore = team.score;
                }
            }
            );

            const winners = teams.filter(team => team.score === maxScore);
            let winnerMessage = '';
            if (winners.length === 1) {
                winnerMessage = `The winner is ${winners[0].name}!`;
            } else {
                winnerMessage = `It's a tie! Winners: ${winners.map(w => w.name).join(', ')}!`;
            }

            winnerText.textContent = winnerMessage;
            winnerAnnouncement.classList.remove('hidden');
            winnerAnnouncement.classList.add('show');

            // Confetti animation
            for (let i = 0; i < 100; i++) {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.setProperty('--x-start', `${Math.random() * 100}vw`);
                confetti.style.setProperty('--y-start', `${Math.random() * -50}px`);
                confetti.style.setProperty('--x-end', `${Math.random() * 100}vw`);
                confetti.style.setProperty('--y-end', `${window.innerHeight + 50}px`);
                confetti.style.animationDelay = `${Math.random() * 2}s`; // Stagger animation
                winnerAnnouncement.appendChild(confetti);
            }

            // Automatically hide winner announcement after some time, then show game over interface
            setTimeout(() => {
                winnerAnnouncement.classList.remove('show');
                winnerAnnouncement.classList.add('hidden');
                winnerAnnouncement.innerHTML = `<span id="winner-text"></span>`; // Clear confetti
                gamePlayInterface.classList.remove('active'); // Hide game play interface
                gameOverInterface.classList.add('active'); // Show game over interface
                // Hide control buttons on game over screen
                backButton.style.display = 'none';
                fullscreenButton.style.display = 'none';
            }, 8000); // Show winner for 8 seconds
        }

        /**
         * Resets the game to its initial setup state.
         * This is called by the "Quit" button.
         */
        function resetGame() {
            gameStarted = false;
            setupInterface.classList.add('active'); // Show setup interface
            gamePlayInterface.classList.remove('active'); // Hide game play interface
            gameOverInterface.classList.remove('active'); // Hide game over interface
            overlay.classList.add('hidden');
            overlay.classList.remove('transparent-backdrop'); // Ensure backdrop is reset
            winnerAnnouncement.classList.add('hidden');
            sentencesTextarea.value = '';
            numTeamsRadios[0].checked = true; // Default to 2 teams
            numTeams = 2;
            updateSentenceInputPrompt();
            sentenceHint.textContent = ''; // Clear hint
            startGameButton.disabled = true; // Disable start button
            cardsGrid.innerHTML = ''; // Clear cards
            teamScoresContainer.innerHTML = ''; // Clear scores
            flippedCardsCount = 0;
            activeTeamIndex = 0;
            currentCardData = null;

            // Hide control buttons on setup screen
            backButton.style.display = 'none';
            fullscreenButton.style.display = 'none';

            // Ensure all card pointer events are reset if any were left disabled
            cardsGrid.querySelectorAll('.card').forEach(card => {
                card.style.pointerEvents = 'auto';
            });
        }

        /**
         * Starts a new round of the game, resetting scores and shuffling cards.
         * This is called by the "Play Again" button.
         */
        function startNewRound() {
            // Reset scores for all teams
            teams.forEach(team => team.score = 0);
            
            // Re-shuffle sentences for new card mapping
            shuffleArray(sentences);

            flippedCardsCount = 0;
            activeTeamIndex = 0;
            gameStarted = true; // Ensure gameStarted is true for gameplay

            // Switch to game play interface
            gameOverInterface.classList.remove('active');
            setupInterface.classList.remove('active');
            gamePlayInterface.classList.add('active');

            // Show control buttons
            backButton.style.display = 'block';
            fullscreenButton.style.display = 'block';

            renderTeamScores(); // Re-render scores (will be all zeros)
            renderCards(); // Re-render cards with new shuffled sentences
            overlay.classList.add('hidden'); // Ensure overlay is hidden
            console.log("New round started with shuffled cards.");
        }

// ... (keep all your existing configuration and variable declarations) ...

/**
 * Toggles fullscreen mode for the game wrapper.
 */
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        gameWrapper.classList.add('fullscreen');
        gameWrapper.requestFullscreen().catch(err => {
            console.error('Fullscreen error:', err);
            gameWrapper.classList.remove('fullscreen');
        });
    } else {
        document.exitFullscreen();
    }
}

/**
 * Handles fullscreen change events to properly clean up classes.
 */
function handleFullscreenChange() {
    if (!document.fullscreenElement) {
        gameWrapper.classList.remove('fullscreen');
    }
}

// ... (keep all your other existing functions) ...

// --- Event Listeners ---
document.addEventListener('fullscreenchange', handleFullscreenChange);

numTeamsRadios.forEach(radio => {
    radio.addEventListener('change', (event) => {
        numTeams = parseInt(event.target.value);
        updateSentenceInputPrompt();
    });
});

sentencesTextarea.addEventListener('input', updateSentenceHint);
startGameButton.addEventListener('click', initializeGame);
backButton.addEventListener('click', resetGame);
fullscreenButton.addEventListener('click', toggleFullscreen); // Updated to use new function
playAgainButton.addEventListener('click', startNewRound);
quitButton.addEventListener('click', resetGame);

// --- Initial Setup on Load ---
window.onload = function() {
    resetGame();
};

function adjustCardGaps() {
    if (document.fullscreenElement) {
        const cardsGrid = document.getElementById('cards-grid');
        const viewportHeight = window.innerHeight;
        
        if (viewportHeight < 500) {
            cardsGrid.style.gap = '8px';
        } else if (viewportHeight < 700) {
            cardsGrid.style.gap = '10px';
        } else {
            cardsGrid.style.gap = '15px';
        }
    }
}

// Add this event listener
window.addEventListener('resize', adjustCardGaps);

// Call it initially when entering fullscreen
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        gameWrapper.classList.add('fullscreen');
        gameWrapper.requestFullscreen().then(() => {
            adjustCardGaps();
        }).catch(err => {
            console.error('Fullscreen error:', err);
            gameWrapper.classList.remove('fullscreen');
        });
    } else {
        document.exitFullscreen();
    }
}

