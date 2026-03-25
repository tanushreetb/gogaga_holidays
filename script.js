document.addEventListener('DOMContentLoaded', () => {
    // 0. Passengers Dropdown - FIRST (High Priority)
    const paxCard = document.getElementById('gogaga-passenger-toggle');
    const paxTrigger = document.getElementById('pax-display-trigger');
    const paxDone = document.getElementById('pax-done-btn');
    const paxText = document.getElementById('gogaga-passenger-text');

    // OPEN / CLOSE
    paxTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        paxCard.classList.toggle('active');
    });

    // DONE BUTTON
    paxDone.addEventListener('click', (e) => {
        e.stopPropagation();
        paxCard.classList.remove('active');
    });

    // GLOBAL CLICK
    document.addEventListener('click', (e) => {
        if (paxCard && !paxCard.contains(e.target)) {
            paxCard.classList.remove('active');
        }
        // Autocomplete close
        const destAuto = document.getElementById('dest-autocomplete');
        if (destAuto && !document.getElementById('destination-input').contains(e.target)) {
            destAuto.innerHTML = '';
        }
    });

    // UPDATE COUNT
    window.updateCount = function (type, delta) {
        const valSpan = document.getElementById(type + '-val');
        if (!valSpan) return;

        let current = parseInt(valSpan.textContent);
        let newValue = current + delta;

        if (type === 'adults' && newValue < 1) newValue = 1;
        if (type === 'children' && newValue < 0) newValue = 0;

        const adults = type === 'adults' ? newValue : parseInt(document.getElementById('adults-val').textContent);
        const children = type === 'children' ? newValue : parseInt(document.getElementById('children-val').textContent);

        // Max 9 passengers
        if (adults + children > 9) return;

        valSpan.textContent = newValue;
        updatePassengerText(adults, children);

        // Signal total update if needed
        if (typeof calculateTotalFare === 'function') {
            calculateTotalFare();
        }
    };

    function updatePassengerText(adults, children) {
        if (!paxText) return;
        let text = `${adults} Adult${adults > 1 ? 's' : ''}`;
        if (children > 0) {
            text += `, ${children} Child${children !== 1 ? 'ren' : ''}`;
        }
        paxText.textContent = text;
    }

    // 1. Sidebar Toggle & Dropdowns
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('sidebar-open');
        });
    }

    // Sidebar Dropdown Toggle
    document.querySelectorAll('.nav-dropdown .nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const parent = item.parentElement;
            parent.classList.toggle('open');
        });
    });

    // 2. City & Holiday Type Logic
    const mainTabs = document.querySelectorAll('.tab-btn');
    const fromCitySelect = document.getElementById('from-city-booking');
    const toCitySelect = document.getElementById('to-city-booking');
    const fromDisplay = document.getElementById('from-city-display');
    const toDisplay = document.getElementById('to-city-display');
    const destInput = document.getElementById('destination-input');
    const autocompleteDiv = document.getElementById('dest-autocomplete');

    const indianCities = [
        "Rajiv Gandhi International Airport (HYD), Hyderabad",
        "Chhatrapati Shivaji Maharaj International Airport (BOM), Mumbai",
        "Indira Gandhi International Airport (DEL), Delhi",
        "Mopa Airport (GOX), Goa",
        "Chennai International Airport (MAA), Chennai",
        "Kempegowda International Airport (BLR), Bengaluru",
        "Cochin International Airport (COK), Kochi"
    ];

    const internationalCities = [
        "Changi Airport (SIN), Singapore",
        "Dubai International Airport (DXB), Dubai, UAE",
        "Suvarnabhumi Airport (BKK), Bangkok, Thailand",
        "Heathrow Airport (LHR), London, UK",
        "Kuala Lumpur International Airport (KUL), Malaysia",
        "Male International Airport (MLE), Maldives"
    ];

    let currentHolidayType = 'indian';

    function updateCityOptions(cities) {
        if (!fromCitySelect || !toCitySelect) return;
        const options = cities.map(city => `<option value="${city}">${city}</option>`).join('');
        fromCitySelect.innerHTML = options;
        toCitySelect.innerHTML = options;

        fromDisplay.textContent = fromCitySelect.value;
        toCitySelect.selectedIndex = cities.length > 1 ? 1 : 0;
        toDisplay.textContent = toCitySelect.value;
    }

    updateCityOptions(indianCities);

    mainTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            mainTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentHolidayType = tab.textContent.toLowerCase().includes('indian') ? 'indian' : 'international';
            const cities = currentHolidayType === 'indian' ? indianCities : internationalCities;
            updateCityOptions(cities);
            destInput.value = '';
            destInput.placeholder = currentHolidayType === 'indian' ? "Select Indian Airport City" : "Select International Airport City";
        });
    });

    // 3. Selection Display Sync
    [fromCitySelect, toCitySelect].forEach((select, idx) => {
        select.addEventListener('change', () => {
            const display = idx === 0 ? fromDisplay : toDisplay;
            display.textContent = select.value;
        });
    });

    // 4. Autocomplete
    destInput.addEventListener('input', () => {
        const val = destInput.value.toLowerCase();
        autocompleteDiv.innerHTML = '';
        if (!val) return;
        const currentCities = currentHolidayType === 'indian' ? indianCities : internationalCities;
        currentCities.filter(d => d.toLowerCase().includes(val)).forEach(place => {
            const item = document.createElement('div');
            item.textContent = place;
            item.addEventListener('click', () => {
                destInput.value = place;
                autocompleteDiv.innerHTML = '';
            });
            autocompleteDiv.appendChild(item);
        });
    });

    // 5. Date Logic
    const tripDateTrigger = document.getElementById('trip-date-trigger');
    const tripStartDateInput = document.getElementById('trip-start-date');
    const depDateInput = document.getElementById('departure-date');
    const retDateInput = document.getElementById('return-date');
    const depDisplay = document.getElementById('dep-date-display');
    const retDisplay = document.getElementById('ret-date-display');

    function formatDate(dateStr, full = false) {
        const date = new Date(dateStr);
        const options = full
            ? { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
            : { weekday: 'short', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    if (tripDateTrigger) {
        tripDateTrigger.addEventListener('click', () => tripStartDateInput.showPicker());
        tripStartDateInput.addEventListener('change', () => {
            tripDateTrigger.textContent = formatDate(tripStartDateInput.value);
            depDateInput.value = tripStartDateInput.value;
            depDisplay.textContent = formatDate(tripStartDateInput.value, true);

            const retDate = new Date(tripStartDateInput.value);
            retDate.setDate(retDate.getDate() + 5);
            const formattedRet = retDate.toISOString().split('T')[0];
            retDateInput.value = formattedRet;
            retDisplay.textContent = formatDate(formattedRet, true);
        });
    }

    [depDisplay, retDisplay].forEach((display, idx) => {
        display.addEventListener('click', () => {
            const input = idx === 0 ? depDateInput : retDateInput;
            input.showPicker();
        });
    });

    [depDateInput, retDateInput].forEach((input, idx) => {
        input.addEventListener('change', () => {
            const display = idx === 0 ? depDisplay : retDisplay;
            if (input.value) {
                display.textContent = formatDate(input.value, true);
                if (idx === 0) {
                    tripStartDateInput.value = input.value;
                    tripDateTrigger.textContent = formatDate(input.value);
                }
            }
        });
    });

    // 6. Search Button
    const searchBtn = document.querySelector('.search-btn-square');
    const flightResults = document.getElementById('flight-results-section');
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            // Hide autocomplete instantly
            if (autocompleteDiv) {
                autocompleteDiv.innerHTML = '';
                autocompleteDiv.style.display = 'none';
            }

            searchBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
            setTimeout(() => {
                searchBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i>';
                flightResults.style.display = 'block';
                flightResults.scrollIntoView({ behavior: 'smooth' });
            }, 800);
        });
    }

    // 8. Star Rating
    document.querySelectorAll('.star-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.parentElement.querySelectorAll('.star-btn').forEach(b => {
                b.classList.remove('active');
                const icon = b.querySelector('i');
                if (icon) icon.className = 'fa-regular fa-star';
            });
            btn.classList.add('active');
            const activeIcon = btn.querySelector('i');
            if (activeIcon) activeIcon.className = 'fa-solid fa-star';
        });
    });

    // 9. Exchange Logic
    const exchangeCircle = document.querySelector('.exchange-circle');
    if (exchangeCircle) {
        exchangeCircle.addEventListener('click', () => {
            const tempVal = fromCitySelect.value;
            fromCitySelect.value = toCitySelect.value;
            toCitySelect.value = tempVal;

            const tempText = fromDisplay.textContent;
            fromDisplay.textContent = toDisplay.textContent;
            toDisplay.textContent = tempText;
        });
    }

    // Sub-tabs
    document.querySelectorAll('.sub-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.parentElement.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // 10. Scalable Flight Decision Engine
    const flightsData = {
        outbound: [
            { id: 'o1', airline: 'Air India Express', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8c/Air_India_Express_Logo.svg/1200px-Air_India_Express_Logo.svg.png', number: 'IX 2879 TC', depTime: '12:05', arrTime: '13:30', duration: '01h 25m', stops: 0, from: 'HYD', to: 'GOI', seats: 1, fares: [{ id: 'f1', type: 'Publish', price: 13300 }, { id: 'f2', type: 'Flexi', price: 29144 }], recommended: true },
            { id: 'o2', airline: 'Air India', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Air_India_logo.svg/2560px-Air_India_logo.svg.png', number: 'AI 542', depTime: '11:30', arrTime: '18:55', duration: '04h 30m', stops: 1, from: 'HYD', to: 'GOX', seats: 4, fares: [{ id: 'f1', type: 'SME', price: 13300 }, { id: 'f2', type: 'Publish', price: 105300 }] },
            { id: 'o3', airline: 'IndiGo', logo: 'https://logos-world.net/wp-content/uploads/2023/04/IndiGo-Logo.png', number: '6E 426', depTime: '08:00', arrTime: '09:30', duration: '01h 30m', stops: 0, from: 'HYD', to: 'GOI', seats: 9, fares: [{ id: 'f1', type: 'Publish', price: 14500 }] },
            { id: 'o4', airline: 'Star Air', logo: 'https://upload.wikimedia.org/wikipedia/en/2/23/Star_Air_%28India%29_logo.png', number: 'S5 212', depTime: '09:50', arrTime: '17:55', duration: '08h 05m', stops: 1, from: 'HYD', to: 'GOX', seats: 5, fares: [{ id: 'f1', type: 'Regular', price: 13300 }, { id: 'f2', type: 'Comfort', price: 18900 }] }
        ],
        inbound: [
            { id: 'i1', airline: 'IndiGo', logo: 'https://logos-world.net/wp-content/uploads/2023/04/IndiGo-Logo.png', number: '6E 427', depTime: '20:50', arrTime: '22:20', duration: '01h 30m', stops: 0, from: 'GOI', to: 'HYD', seats: 9, fares: [{ id: 'f1', type: 'Publish', price: 13300 }], recommended: true },
            { id: 'i2', airline: 'Air India Express', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8c/Air_India_Express_Logo.svg/1200px-Air_India_Express_Logo.svg.png', number: 'IX 2880', depTime: '14:20', arrTime: '15:45', duration: '01h 25m', stops: 0, from: 'GOI', to: 'HYD', seats: 2, fares: [{ id: 'f1', type: 'Publish', price: 13300 }, { id: 'f2', type: 'XpressBiz', price: 29144 }] },
            { id: 'i3', airline: 'Air India', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Air_India_logo.svg/2560px-Air_India_logo.svg.png', number: 'AI 543', depTime: '13:15', arrTime: '06:15', duration: '04h 30m', stops: 1, from: 'GOX', to: 'HYD', seats: 4, fares: [{ id: 'f1', type: 'Publish', price: 105300 }] }
        ]
    };

    const baggageMap = {
        'Publish': { hand: '7 Kg', check: '15 Kg', ref: 'Refundable' },
        'Flexi': { hand: '7 Kg', check: '20 Kg', ref: 'Free Reschedule' },
        'XpressBiz': { hand: '10 Kg', check: '25 Kg', ref: 'Priority Boarding' },
        'SME': { hand: '7 Kg', check: '15 Kg', ref: 'Corporate Benefit' },
        'Regular': { hand: '7 Kg', check: '15 Kg', ref: 'Non-Refundable' },
        'Comfort': { hand: '7 Kg', check: '20 Kg', ref: 'Refundable' }
    };

    function renderFlightsList(containerId, data, type) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';

        data.forEach(flight => {
            const card = document.createElement('div');
            card.className = `selection-card ${flight.recommended ? 'recommended' : ''}`;
            card.dataset.airline = flight.airline;
            card.dataset.flightId = flight.id;

            let faresHtml = '';
            flight.fares.forEach((fare, idx) => {
                faresHtml += `
                    <div class="fare-box" data-price="${fare.price}" data-type="${fare.type}">
                        <input type="radio" name="${flight.id}-fare" ${idx === 0 ? '' : ''}>
                        <strong>₹ ${fare.price.toLocaleString()}</strong>
                        <span class="tag ${fare.type.toLowerCase().replace(/\s+/g, '-')}">${fare.type}</span>
                    </div>
                `;
            });

            // Default baggage from first fare
            const defBaggage = baggageMap[flight.fares[0].type] || baggageMap['Publish'];

            card.innerHTML = `
                <div class="card-row-top">
                    <img src="${flight.logo}" class="mini-logo">
                    <div class="brand"><strong>${flight.airline}</strong><span>${flight.number}</span></div>
                    <div class="time-box"><strong>${flight.depTime}</strong><span>${flight.from}</span></div>
                    <div class="dur-box"><span>${flight.duration}</span><div class="seats-left">${flight.seats} seat(s) left</div></div>
                    <div class="time-box"><strong>${flight.arrTime}</strong><span>${flight.to}</span></div>
                </div>
                <div class="fare-options">${faresHtml}</div>
                <div class="benefit-strip">
                    <div class="benefit-item"><i class="fa-solid fa-briefcase"></i> <span>Hand: ${defBaggage.hand}</span></div>
                    <div class="benefit-item"><i class="fa-solid fa-suitcase-rolling"></i> <span>Check-in: ${defBaggage.check}</span></div>
                    <div class="benefit-item"><i class="fa-solid fa-rotate-left"></i> <span>${defBaggage.ref}</span></div>
                    <div class="benefit-item"><i class="fa-solid fa-circle-info"></i> <span style="text-decoration: underline; cursor: pointer;">Rules</span></div>
                </div>
            `;
            container.appendChild(card);
        });

        // Add event delegation for this container
        container.querySelectorAll('.fare-box').forEach(box => {
            box.addEventListener('click', (e) => {
                e.stopPropagation();
                const colWrapper = container.closest('.selection-column');
                const pCard = box.closest('.selection-card');

                colWrapper.querySelectorAll('.selection-card').forEach(c => c.classList.remove('selected'));
                colWrapper.querySelectorAll('.fare-box').forEach(b => b.classList.remove('active'));

                pCard.classList.add('selected');
                box.classList.add('active');
                box.querySelector('input').checked = true;

                // Update baggage row
                const fareType = box.dataset.type;
                const baggage = baggageMap[fareType] || baggageMap['Publish'];
                const benefitRow = pCard.querySelector('.benefit-strip');
                benefitRow.innerHTML = `
                    <div class="benefit-item"><i class="fa-solid fa-briefcase"></i> <span>Hand: ${baggage.hand}</span></div>
                    <div class="benefit-item"><i class="fa-solid fa-suitcase-rolling"></i> <span>Check-in: ${baggage.check}</span></div>
                    <div class="benefit-item"><i class="fa-solid fa-rotate-left"></i> <span>${baggage.ref}</span></div>
                    <div class="benefit-item"><i class="fa-solid fa-circle-info"></i> <span style="text-decoration: underline; cursor: pointer;">Rules</span></div>
                `;

                calculateTotalFare();
            });
        });

        container.querySelectorAll('.selection-card').forEach(c => {
            c.addEventListener('click', () => {
                const firstFare = c.querySelector('.fare-box');
                if (firstFare) firstFare.click();
            });
        });
    }

    // --- Live Pricing Engine ---
    let lastTotal = 0;

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = "₹" + Math.floor(progress * (end - start) + start).toLocaleString();
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.innerHTML = "₹" + end.toLocaleString();
            }
        };
        window.requestAnimationFrame(step);
    }

    function calculateTotalFare() {
        const outActive = document.querySelector('#outbound-column .fare-box.active');
        const inActive = document.querySelector('#inbound-column .fare-box.active');

        const outPrice = outActive ? parseInt(outActive.dataset.price) : 0;
        const inPrice = inActive ? parseInt(inActive.dataset.price) : 0;

        const adults = parseInt(document.getElementById('adults-val').textContent);
        const children = parseInt(document.getElementById('children-val').textContent);

        const totalPax = adults + children;
        const rawTotal = (outPrice + inPrice) * totalPax;

        // UI Updates - Summary Bar
        const outName = document.getElementById('summary-outbound-name');
        const outPriceDisp = document.getElementById('summary-outbound-price');
        const inName = document.getElementById('summary-inbound-name');
        const inPriceDisp = document.getElementById('summary-inbound-price');
        const totalDisp = document.getElementById('total-price-display');
        const paxSummary = document.getElementById('pax-count-summary');

        if (outActive) {
            const card = outActive.closest('.selection-card');
            if (outName) outName.textContent = card.dataset.airline;
            if (outPriceDisp) outPriceDisp.textContent = `₹${outPrice.toLocaleString()}`;
            const times = card.querySelectorAll('.time-box strong');
            if (times.length >= 2) {
                document.getElementById('summary-outbound-time').textContent = `${times[0].textContent} → ${times[1].textContent}`;
            }
        }
        if (inActive) {
            const card = inActive.closest('.selection-card');
            if (inName) inName.textContent = card.dataset.airline;
            if (inPriceDisp) inPriceDisp.textContent = `₹${inPrice.toLocaleString()}`;
            const times = card.querySelectorAll('.time-box strong');
            if (times.length >= 2) {
                document.getElementById('summary-inbound-time').textContent = `${times[0].textContent} → ${times[1].textContent}`;
            }
        }

        if (paxSummary) paxSummary.textContent = `for ${adults} adult${adults > 1 ? 's' : ''}, ${children} child${children !== 1 ? 'ren' : ''}`;

        // Tooltip Breakdown
        const adultTotal = (outPrice + inPrice) * adults;
        const childTotal = (outPrice + inPrice) * children;

        const aBrk = document.getElementById('adult-breakdown');
        const cBrk = document.getElementById('child-breakdown');
        const tBrk = document.getElementById('tooltip-total');

        if (aBrk) {
            aBrk.previousElementSibling.textContent = `Adults x ${adults}`;
            aBrk.textContent = `₹${adultTotal.toLocaleString()}`;
        }
        if (cBrk) {
            cBrk.previousElementSibling.textContent = `Children x ${children}`;
            cBrk.textContent = `₹${childTotal.toLocaleString()}`;
        }
        if (tBrk) tBrk.textContent = `₹${rawTotal.toLocaleString()}`;

        if (totalDisp) {
            animateValue(totalDisp, lastTotal, rawTotal, 400);
            lastTotal = rawTotal;
        }
    }



    function applyFilters() {
        const sortBy = document.getElementById('sort-selector').value;
        const airlineFilter = document.getElementById('airline-filter').value;
        const activePill = document.querySelector('.pill.active');
        const stopsFilter = activePill ? activePill.dataset.stops : 'all';

        const processList = (list) => {
            let filtered = [...list];
            if (airlineFilter !== 'all') filtered = filtered.filter(f => f.airline === airlineFilter);
            if (stopsFilter !== 'all') filtered = filtered.filter(f => f.stops === parseInt(stopsFilter));

            if (sortBy === 'cheapest') filtered.sort((a, b) => a.fares[0].price - b.fares[0].price);
            if (sortBy === 'fastest') filtered.sort((a, b) => parseInt(a.duration) - parseInt(b.duration));

            return filtered;
        };

        renderFlightsList('outbound-results-container', processList(flightsData.outbound), 'outbound');
        renderFlightsList('inbound-results-container', processList(flightsData.inbound), 'inbound');

        // Auto-select first flight in both columns
        const firstOut = document.querySelector('#outbound-results-container .selection-card');
        if (firstOut) firstOut.click();
        const firstIn = document.querySelector('#inbound-results-container .selection-card');
        if (firstIn) firstIn.click();
    }

    // Filter Listeners
    const sortSel = document.getElementById('sort-selector');
    const airFil = document.getElementById('airline-filter');
    const pillsList = document.querySelectorAll('.pill');

    if (sortSel) sortSel.addEventListener('change', applyFilters);
    if (airFil) airFil.addEventListener('change', applyFilters);
    pillsList.forEach(p => {
        p.addEventListener('click', () => {
            pillsList.forEach(pill => pill.classList.remove('active'));
            p.classList.add('active');
            applyFilters();
        });
    });

    // Initial Trigger
    applyFilters();

    document.addEventListener('click', (e) => {
        if (paxToggleCard && !paxToggleCard.contains(e.target)) {
            paxToggleCard.classList.remove('active');
        }
        const destAuto = document.getElementById('dest-autocomplete');
        if (destAuto && !document.getElementById('destination-input').contains(e.target)) {
            destAuto.innerHTML = '';
        }
    });
    document.addEventListener('click', (e) => {
        if (paxToggleCard && !paxToggleCard.contains(e.target)) {
            paxToggleCard.classList.remove('active');
        }
        const destAuto = document.getElementById('dest-autocomplete');
        if (destAuto && !document.getElementById('destination-input').contains(e.target)) {
            destAuto.innerHTML = '';
        }
    });
});
