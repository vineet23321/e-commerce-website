// You can add interactivity here if needed, e.g., select payment method
console.log("Payment options loaded");

// Payment Processing Logic
document.addEventListener('DOMContentLoaded', () => {
    // Payment timer
    let timeLeft = 600; // 10 minutes in seconds
    const timerElement = document.querySelector('.payment-timer span');
    
    const timer = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            showPaymentExpired();
        }
        timeLeft--;
    }, 1000);

    // Quick Pay Options
    const quickPayOptions = document.querySelectorAll('.quick-pay-option');
    quickPayOptions.forEach(option => {
        option.addEventListener('click', () => {
            const paymentMethod = option.querySelector('span').textContent;
            showUPIInput(paymentMethod);
        });
    });

    // Payment Method Cards
    const paymentMethodCards = document.querySelectorAll('.payment-method-card');
    paymentMethodCards.forEach(card => {
        card.addEventListener('click', () => {
            const paymentMethod = card.querySelector('h4').textContent;
            handlePaymentMethodSelection(card, paymentMethod);
        });
    });

    // Handle payment method selection
    function handlePaymentMethodSelection(element, methodName) {
        // Remove previous selection
        document.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        
        // Add new selection
        element.classList.add('selected');
        
        // Enable pay button
        document.querySelector('.pay-now-btn').disabled = false;
        
        // If SpEEdO Wallet is selected, show wallet section
        if (methodName === 'SpEEdO Wallet') {
            showSpEEdOWallet();
        }
    }

    // Back button functionality
    document.querySelector('.back-btn').addEventListener('click', () => {
        if (confirm('Are you sure you want to cancel this payment?')) {
            window.history.back();
        }
    });

    // Escape key to go back
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (confirm('Are you sure you want to cancel this payment?')) {
                window.history.back();
            }
        }
    });

    // Pay Now button functionality
    const payNowBtn = document.querySelector('.pay-now-btn');
    payNowBtn.addEventListener('click', () => {
        const selectedMethod = document.querySelector('.selected');
        if (!selectedMethod) {
            showError('Please select a payment method');
            return;
        }

        // Show loading state
        payNowBtn.disabled = true;
        payNowBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

        // Simulate payment processing
        setTimeout(() => {
            processPayment(selectedMethod);
        }, 2000);
    });

    // SpEEdO Wallet Functionality
    let walletBalance = 1000; // Initial balance

    function updateWalletBalance() {
        const balanceElement = document.querySelector('.balance-amount');
        if (balanceElement) {
            balanceElement.textContent = `₹${walletBalance.toFixed(2)}`;
        }
    }

    function showAddMoneyModal() {
        const modal = document.getElementById('addMoneyModal');
        if (modal) {
            modal.style.display = 'block';
        }
    }

    function hideAddMoneyModal() {
        const modal = document.getElementById('addMoneyModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    function addMoney(amount) {
        walletBalance += amount;
        updateWalletBalance();
        hideAddMoneyModal();
        showSuccessMessage(`Successfully added ₹${amount.toFixed(2)} to your wallet`);
    }

    function useWalletForPayment() {
        const amount = parseFloat(document.querySelector('.amount').textContent.replace('₹', ''));
        if (walletBalance >= amount) {
            walletBalance -= amount;
            updateWalletBalance();
            processPayment();
        } else {
            showErrorMessage('Insufficient balance in wallet');
        }
    }

    // Show SpEEdO Wallet Section
    function showSpEEdOWallet() {
        const walletSection = document.querySelector('.speedo-wallet-section');
        if (walletSection) {
            walletSection.style.display = 'block';
            walletSection.style.animation = 'slideDown 0.3s ease';
        }
    }

    // Hide SpEEdO Wallet Section
    function hideSpEEdOWallet() {
        const walletSection = document.querySelector('.speedo-wallet-section');
        if (walletSection) {
            walletSection.style.display = 'none';
        }
    }

    // Event Listeners for wallet
    document.addEventListener('DOMContentLoaded', () => {
        updateWalletBalance();

        // Handle SpEEdO Wallet selection
        const speedoWalletCard = document.querySelector('.payment-method-card:nth-child(3)');
        if (speedoWalletCard) {
            speedoWalletCard.addEventListener('click', () => {
                showSpEEdOWallet();
                // Mark this payment method as selected
                document.querySelectorAll('.payment-method-card').forEach(card => {
                    card.classList.remove('selected');
                });
                speedoWalletCard.classList.add('selected');
            });
        }

        const addMoneyBtn = document.querySelector('.add-money-btn');
        if (addMoneyBtn) {
            addMoneyBtn.addEventListener('click', showAddMoneyModal);
        }

        const useWalletBtn = document.querySelector('.use-wallet-btn');
        if (useWalletBtn) {
            useWalletBtn.addEventListener('click', useWalletForPayment);
        }

        const amountButtons = document.querySelectorAll('.amount-btn');
        amountButtons.forEach(button => {
            button.addEventListener('click', () => {
                const amount = parseFloat(button.dataset.amount);
                addMoney(amount);
            });
        });

        const customAmountInput = document.querySelector('.custom-amount input');
        const addCustomAmountBtn = document.querySelector('.add-custom-amount');
        if (customAmountInput && addCustomAmountBtn) {
            addCustomAmountBtn.addEventListener('click', () => {
                const amount = parseFloat(customAmountInput.value);
                if (amount && amount > 0) {
                    addMoney(amount);
                } else {
                    showErrorMessage('Please enter a valid amount');
                }
            });
        }

        // Close modal when clicking outside or on close button
        const closeModalBtn = document.querySelector('.close-modal');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', hideAddMoneyModal);
        }

        window.addEventListener('click', (event) => {
            const modal = document.getElementById('addMoneyModal');
            if (event.target === modal) {
                hideAddMoneyModal();
            }
        });

        // Handle other payment method selections
        const otherPaymentCards = document.querySelectorAll('.payment-method-card:not(:nth-child(3))');
        otherPaymentCards.forEach(card => {
            card.addEventListener('click', () => {
                hideSpEEdOWallet();
                // Mark this payment method as selected
                document.querySelectorAll('.payment-method-card').forEach(c => {
                    c.classList.remove('selected');
                });
                card.classList.add('selected');
            });
        });
    });

    // Payment processing function
    function processPayment(method) {
        const methodName = method.querySelector('span, h4').textContent;
        
        // Show loading state
        const payNowBtn = document.querySelector('.pay-now-btn');
        payNowBtn.disabled = true;
        payNowBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

        // Simulate API call
        setTimeout(() => {
            const success = Math.random() > 0.1; // 90% success rate for demo
            
            if (success) {
                showSuccess(methodName);
            } else {
                showError('Payment failed. Please try again.');
                payNowBtn.disabled = false;
                payNowBtn.innerHTML = '<span class="btn-text">Pay Securely</span><span class="btn-amount">₹126.99</span>';
            }
        }, 2000);
    }

    // Show success message
    function showSuccess(method) {
        const container = document.querySelector('.mobile-container');
        const paymentMethod = method || 'SpEEdO Wallet'; // Default to SpEEdO Wallet if no method provided
        
        container.innerHTML = `
            <div class="payment-success">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2>Payment Successful!</h2>
                <p>Payment of ₹126.99 was completed using ${paymentMethod}</p>
                <div class="order-details">
                    <p>Order ID: ${generateOrderId()}</p>
                    <p>Transaction ID: ${generateTransactionId()}</p>
                    <p>Payment Method: ${paymentMethod}</p>
                    <p>Date: ${new Date().toLocaleDateString()}</p>
                    <p>Time: ${new Date().toLocaleTimeString()}</p>
                </div>
                <div class="feedback-section">
                    <h3>Rate your experience</h3>
                    <div class="stars" role="radiogroup" aria-label="Rating">
                        <button class="star" data-value="1" aria-label="1 star" type="button">★</button>
                        <button class="star" data-value="2" aria-label="2 stars" type="button">★</button>
                        <button class="star" data-value="3" aria-label="3 stars" type="button">★</button>
                        <button class="star" data-value="4" aria-label="4 stars" type="button">★</button>
                        <button class="star" data-value="5" aria-label="5 stars" type="button">★</button>
                    </div>
                    <textarea class="feedback-text" rows="3" placeholder="Share your feedback (optional)"></textarea>
                    <button class="submit-feedback-btn" type="button">Submit feedback</button>
                    <p class="feedback-helper">Your feedback helps us improve.</p>
                </div>
                <button class="continue-btn" onclick="window.location.href='dashboard.html'">
                    Continue Shopping
                </button>
            </div>
        `;

        // Rating and feedback logic (scoped inside success render)
        const starButtons = container.querySelectorAll('.feedback-section .star');
        const submitBtn = container.querySelector('.submit-feedback-btn');
        const feedbackText = container.querySelector('.feedback-text');
        let selectedRating = 0;

        function paintStars(rating) {
            starButtons.forEach((btn) => {
                const value = Number(btn.getAttribute('data-value'));
                if (value <= rating) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
        }

        starButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                selectedRating = Number(btn.getAttribute('data-value'));
                paintStars(selectedRating);
            });
            btn.addEventListener('mouseenter', () => {
                paintStars(Number(btn.getAttribute('data-value')));
            });
        });
        const starsContainer = container.querySelector('.feedback-section .stars');
        if (starsContainer) {
            starsContainer.addEventListener('mouseleave', () => paintStars(selectedRating));
        }

        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                // Basic guard: require at least 1 star
                if (selectedRating === 0) {
                    // Inline minimal nudge without reusing global showError name
                    const existing = container.querySelector('.feedback-error');
                    if (!existing) {
                        const msg = document.createElement('div');
                        msg.className = 'feedback-error';
                        msg.textContent = 'Please select a rating.';
                        submitBtn.parentElement.insertBefore(msg, submitBtn);
                        setTimeout(() => msg.remove(), 2000);
                    }
                    return;
                }

                // Enrich feedback with user and purchased items if available
                let customerName = 'Guest';
                let items = [];
                let orderId = '';
                try {
                    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
                    if (currentUser) {
                        customerName = currentUser.userName || currentUser.mobile || 'User';
                    }
                    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
                    if (Array.isArray(orders) && orders.length) {
                        // pick the most recent order by date
                        const latest = orders.slice().sort((a,b)=> new Date(b.date) - new Date(a.date))[0];
                        if (latest) {
                            items = Array.isArray(latest.items) ? latest.items : [];
                            orderId = latest.id || '';
                        }
                    }
                    // Fallback: if no items found from orders, read from cart
                    if (!items || items.length === 0) {
                        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
                        if (Array.isArray(cart) && cart.length) {
                            items = cart.map(it => ({ name: it.name, quantity: it.quantity || 1 }));
                        }
                    }
                } catch (e) { /* ignore */ }

                const entry = {
                    rating: selectedRating,
                    comment: (feedbackText && feedbackText.value ? feedbackText.value.trim() : ''),
                    timestamp: new Date().toISOString(),
                    customerName,
                    items,
                    orderId
                };

                try {
                    const key = 'paymentFeedback';
                    const prev = JSON.parse(localStorage.getItem(key) || '[]');
                    prev.push(entry);
                    localStorage.setItem(key, JSON.stringify(prev));
                } catch (e) {
                    // Ignore storage errors silently for now
                }

                const section = container.querySelector('.feedback-section');
                if (section) {
                    section.innerHTML = `
                        <div class="feedback-thanks">
                            <i class="fas fa-smile"></i>
                            <p>Thank you for your feedback!</p>
                        </div>
                    `;
                }
            });
        }
    }

    // Show error message
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        `;
        document.querySelector('.mobile-container').prepend(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 3000);
    }

    // Show payment expired message
    function showPaymentExpired() {
        const container = document.querySelector('.mobile-container');
        container.innerHTML = `
            <div class="payment-expired">
                <div class="expired-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <h2>Payment Session Expired</h2>
                <p>Your payment session has expired. Please initiate a new payment.</p>
                <button class="retry-btn" onclick="window.location.reload()">
                    Try Again
                </button>
            </div>
        `;
    }

    // Helper functions
    function generateOrderId() {
        return 'ORD' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    function generateTransactionId() {
        return 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase();
    }

    // UPI Input Modal
    function showUPIInput(paymentMethod) {
        const modal = document.createElement('div');
        modal.className = 'upi-modal';
        modal.innerHTML = `
            <div class="upi-modal-content">
                <div class="upi-modal-header">
                    <h3>Enter ${paymentMethod} UPI ID</h3>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="upi-modal-body">
                    <div class="upi-input-group">
                        <input type="text" class="upi-input" placeholder="Enter UPI ID" />
                        <button class="verify-btn">Verify</button>
                    </div>
                    <div class="upi-example">
                        <p>Example: 1234567890@upi</p>
                    </div>
                    <div class="waiting-confirmation" style="display: none;">
                        <div class="waiting-icon">
                            <i class="fas fa-spinner fa-spin"></i>
                        </div>
                        <h4>Waiting for Confirmation</h4>
                        <p class="countdown">30 seconds remaining</p>
                        <p class="confirmation-message">Please approve the payment in your UPI app</p>
                    </div>
                </div>
                <div class="upi-modal-footer">
                    <button class="cancel-btn">Cancel</button>
                    <button class="proceed-btn" disabled>Proceed to Pay</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Add event listeners
        const closeBtn = modal.querySelector('.close-modal');
        const cancelBtn = modal.querySelector('.cancel-btn');
        const upiInput = modal.querySelector('.upi-input');
        const verifyBtn = modal.querySelector('.verify-btn');
        const proceedBtn = modal.querySelector('.proceed-btn');
        const waitingSection = modal.querySelector('.waiting-confirmation');
        const countdownElement = modal.querySelector('.countdown');

        let countdownInterval;
        let remainingSeconds = 30;

        function closeModal() {
            clearInterval(countdownInterval);
            modal.remove();
        }

        function startCountdown() {
            waitingSection.style.display = 'block';
            proceedBtn.style.display = 'none';
            cancelBtn.style.display = 'none';
            upiInput.disabled = true;
            verifyBtn.disabled = true;

            countdownInterval = setInterval(() => {
                remainingSeconds--;
                countdownElement.textContent = `${remainingSeconds} seconds remaining`;

                if (remainingSeconds <= 0) {
                    clearInterval(countdownInterval);
                    processPayment({ querySelector: () => ({ textContent: paymentMethod }) });
                    closeModal();
                }
            }, 1000);
        }

        closeBtn.addEventListener('click', closeModal);
        cancelBtn.addEventListener('click', closeModal);

        upiInput.addEventListener('input', () => {
            const isValid = validateUPI(upiInput.value);
            verifyBtn.disabled = !isValid;
        });

        verifyBtn.addEventListener('click', () => {
            if (validateUPI(upiInput.value)) {
                proceedBtn.disabled = false;
                verifyBtn.textContent = 'Verified';
                verifyBtn.style.backgroundColor = '#27ae60';
            }
        });

        proceedBtn.addEventListener('click', () => {
            if (!proceedBtn.disabled) {
                startCountdown();
            }
        });

        // Enter key support for UPI input
        upiInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !verifyBtn.disabled) {
                e.preventDefault();
                verifyBtn.click();
            }
        });

        // Enter key to proceed after verification
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !proceedBtn.disabled && proceedBtn.style.display !== 'none') {
                e.preventDefault();
                proceedBtn.click();
            }
        });

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeModal();
            }
        });
    }

    function validateUPI(upiId) {
        // Basic UPI ID validation
        const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
        return upiRegex.test(upiId);
    }

    // Card Details Form Functionality
    const cardDetailsSection = document.querySelector('.card-details-section');
    const cardForm = document.getElementById('cardForm');
    const cardNumberInput = document.getElementById('cardNumber');
    const expiryDateInput = document.getElementById('expiryDate');
    const cvvInput = document.getElementById('cvv');
    const cardNameInput = document.getElementById('cardName');
    const cardNicknameInput = document.getElementById('cardNickname');
    const saveCardBtn = document.querySelector('.save-card-btn');
    const payNowCardBtn = document.querySelector('.pay-now-card-btn');

    // Format card number with spaces
    cardNumberInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/(\d{4})/g, '$1 ').trim();
        e.target.value = value;
        validateCardNumber(e.target);
    });

    // Enter key navigation for card form
    cardNumberInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            expiryDateInput.focus();
        }
    });

    expiryDateInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            cvvInput.focus();
        }
    });

    cvvInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            cardNameInput.focus();
        }
    });

    cardNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            cardNicknameInput.focus();
        }
    });

    cardNicknameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            payNowCardBtn.click();
        }
    });

    // Format expiry date
    expiryDateInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2);
        }
        e.target.value = value;
        validateExpiryDate(e.target);
    });

    // Format CVV
    cvvInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
        validateCVV(e.target);
    });

    // Show card type icon based on card number
    cardNumberInput.addEventListener('input', (e) => {
        const cardTypeIcon = document.querySelector('.card-type-icon');
        const cardNumber = e.target.value.replace(/\s/g, '');
        
        if (cardNumber.startsWith('4')) {
            cardTypeIcon.className = 'card-type-icon fab fa-cc-visa';
        } else if (cardNumber.startsWith('5')) {
            cardTypeIcon.className = 'card-type-icon fab fa-cc-mastercard';
        } else if (cardNumber.startsWith('3')) {
            cardTypeIcon.className = 'card-type-icon fab fa-cc-amex';
        } else {
            cardTypeIcon.className = 'card-type-icon fas fa-credit-card';
        }
    });

    // Show CVV info tooltip
    const cvvInfo = document.querySelector('.cvv-info');
    cvvInfo.addEventListener('mouseover', () => {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = '3 or 4 digit security code on the back of your card';
        cvvInfo.appendChild(tooltip);
    });

    cvvInfo.addEventListener('mouseout', () => {
        const tooltip = cvvInfo.querySelector('.tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    });

    // Validate card number
    function validateCardNumber(input) {
        const cardNumber = input.value.replace(/\s/g, '');
        const errorMessage = input.parentElement.nextElementSibling;
        
        if (cardNumber.length < 16) {
            showError(input, 'Please enter a valid card number');
            return false;
        }
        
        // Luhn algorithm check
        let sum = 0;
        let isEven = false;
        
        for (let i = cardNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cardNumber.charAt(i));
            
            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }
            
            sum += digit;
            isEven = !isEven;
        }
        
        if (sum % 10 !== 0) {
            showError(input, 'Invalid card number');
            return false;
        }
        
        clearError(input);
        return true;
    }

    // Validate expiry date
    function validateExpiryDate(input) {
        const expiryDate = input.value;
        const errorMessage = input.parentElement.nextElementSibling;
        
        if (!expiryDate.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
            showError(input, 'Please enter a valid expiry date (MM/YY)');
            return false;
        }
        
        const [month, year] = expiryDate.split('/');
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (parseInt(year) < currentYear || 
            (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
            showError(input, 'Card has expired');
            return false;
        }
        
        clearError(input);
        return true;
    }

    // Validate CVV
    function validateCVV(input) {
        const cvv = input.value;
        const errorMessage = input.parentElement.nextElementSibling;
        
        if (cvv.length < 3) {
            showError(input, 'Please enter a valid CVV');
            return false;
        }
        
        clearError(input);
        return true;
    }

    // Show error message
    function showError(input, message) {
        input.classList.add('error');
        const errorMessage = document.createElement('div');
        errorMessage.className = 'error-message show';
        errorMessage.textContent = message;
        
        if (!input.parentElement.nextElementSibling) {
            input.parentElement.parentElement.appendChild(errorMessage);
        } else {
            input.parentElement.nextElementSibling.textContent = message;
            input.parentElement.nextElementSibling.classList.add('show');
        }
    }

    // Clear error message
    function clearError(input) {
        input.classList.remove('error');
        const errorMessage = input.parentElement.nextElementSibling;
        if (errorMessage) {
            errorMessage.classList.remove('show');
        }
    }

    // Save card functionality
    saveCardBtn.addEventListener('click', () => {
        if (validateCardForm()) {
            // Here you would typically send the card details to your backend
            // to save the card for future use
            showSuccessMessage('Card saved successfully!');
        }
    });

    // Pay now functionality
    payNowCardBtn.addEventListener('click', () => {
        if (validateCardForm()) {
            // Here you would typically process the payment
            processPayment();
        }
    });

    // Validate entire card form
    function validateCardForm() {
        const cardNumberValid = validateCardNumber(cardNumberInput);
        const expiryDateValid = validateExpiryDate(expiryDateInput);
        const cvvValid = validateCVV(cvvInput);
        const cardName = cardNameInput.value.trim();
        
        if (cardName.length < 3) {
            showError(cardNameInput, 'Please enter the name on card');
            return false;
        }
        
        return cardNumberValid && expiryDateValid && cvvValid;
    }

    // Show/hide card details section
    function showCardDetails() {
        cardDetailsSection.style.display = 'block';
        // Hide other payment sections
        document.querySelector('.speedo-wallet-section').style.display = 'none';
        document.querySelector('.upi-section').style.display = 'none';
    }

    function hideCardDetails() {
        cardDetailsSection.style.display = 'none';
    }

    // Add event listener for credit/debit card button
    document.getElementById('cardPaymentBtn').addEventListener('click', () => {
        showCardDetails();
    });
});
