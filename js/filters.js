const filterForm = document.querySelector('#filter-form');
const resetButton = document.querySelector('#reset-button');
const cards = document.querySelectorAll('.card');
const resultsStatus = document.querySelector('#results-status');
const emptyMessage = document.querySelector('#empty-message');
const liveStatus = document.querySelector('#live-status');
let announceTimer;

function getActiveFilters() {
    const checkedBoxes = document.querySelectorAll('input[name="features"]:checked');
    const features = [];

    checkedBoxes.forEach(function (checkbox) {
        features.push(checkbox.value);
    });

    return {
        noise: document.querySelector('input[name="noise"]:checked').value,
        lighting: document.querySelector('input[name="lighting"]:checked').value,
        traffic: document.querySelector('input[name="traffic"]:checked').value,
        features: features
    };
}

function matchesChoice(cardValue, chosenValue) {
    return chosenValue === 'any' || cardValue  === chosenValue;
}

function matchesFilters(card, filters) {
    if (!matchesChoice(card.dataset.noise, filters.noise) || !matchesChoice(card.dataset.lighting, filters.lighting) || !matchesChoice(card.dataset.traffic, filters.traffic)) {
        return false;
    }

    const cardFeatures = card.dataset.features.split(' ');

    for (const feature of filters.features) {
        if (!cardFeatures.includes(feature)) {
            return false;
        }
    }

    return true;
}

function announce(message) {
    // Empty the region first, so the same message is read again if it repeats.
    liveStatus.textContent = '';
    clearTimeout(announceTimer);

    // Wait a moment so VoiceOver finishes reading the option the user just picked.
    // If the user keeps pressing arrow keys, only the last result is read.
    announceTimer = setTimeout(function () {
        liveStatus.textContent = message;
    }, 500);
}

function updateResultsStatus(count, shouldAnnounce) {
    let message;

    if (count === 1) {
        message = '1 study spot found';
    } else {
        message = `${count} study spots found`;
    }

    resultsStatus.textContent = message;
    emptyMessage.classList.toggle('is-hidden', count > 0);

    if (shouldAnnounce) {
        if (count === 0) {
            message = message + '. ' + emptyMessage.textContent.trim();
        }
        announce(message);
    }
}

function applyFilters(shouldAnnounce) {
    const filters = getActiveFilters();
    let count = 0;

    cards.forEach(function (card) {
        const isMatch = matchesFilters(card, filters);
        card.classList.toggle('is-hidden', !isMatch);

        if (isMatch) {
            count++;
        }
    });

    updateResultsStatus(count, shouldAnnounce);
}

function resetFilters() {
    filterForm.reset();
    applyFilters(true);
}

filterForm.addEventListener('change', function () {
    applyFilters(true);
});
resetButton.addEventListener('click', resetFilters);

// Show the starting count without reading it aloud when the page loads.
applyFilters(false);
