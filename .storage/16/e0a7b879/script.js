// Global utility functions

// Show message function
function showMessage(message, type = 'success') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Add to body
    document.body.appendChild(messageDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Form validation functions
function validateEmail(email) {
    return email.includes('@gmail.com');
}

function validatePhone(phone) {
    return /^\d{10}$/.test(phone);
}

function validatePassword(password) {
    if (password.length < 6 || password.length > 14) return false;
    if (!/^[A-Z]/.test(password)) return false; // Must start with capital
    if (!/[!@#$%^&*()]/.test(password)) return false; // Must contain special char
    return true;
}

// Real-time form validation
document.addEventListener('DOMContentLoaded', function() {
    // Add validation to all forms
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateInput(this);
            });
            
            input.addEventListener('input', function() {
                clearValidationError(this);
            });
        });
    });
});

function validateInput(input) {
    const value = input.value.trim();
    const name = input.name;
    let isValid = true;
    let errorMessage = '';
    
    // Clear previous errors
    clearValidationError(input);
    
    if (!value && input.required) {
        isValid = false;
        errorMessage = 'This field is required';
    } else if (value) {
        switch (name) {
            case 'email':
            case 'adminEmail':
            case 'credEmail':
            case 'collegeEmail':
                if (!validateEmail(value)) {
                    isValid = false;
                    errorMessage = 'Email must contain @gmail.com';
                }
                break;
                
            case 'phoneNumber':
            case 'adminPhone':
                if (!validatePhone(value)) {
                    isValid = false;
                    errorMessage = 'Phone number must be exactly 10 digits';
                }
                break;
                
            case 'password':
            case 'adminPassword':
                if (!validatePassword(value)) {
                    isValid = false;
                    errorMessage = 'Password must start with capital letter, contain special character, and be 6-14 characters long';
                }
                break;
                
            case 'grid1':
            case 'grid2':
                if (value.length !== 4) {
                    isValid = false;
                    errorMessage = 'Grid value must be exactly 4 characters';
                }
                break;
        }
    }
    
    if (!isValid) {
        showValidationError(input, errorMessage);
    }
    
    return isValid;
}

function showValidationError(input, message) {
    input.style.borderColor = '#e53e3e';
    
    // Remove existing error message
    const existingError = input.parentNode.querySelector('.validation-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Add new error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'validation-error';
    errorDiv.style.color = '#e53e3e';
    errorDiv.style.fontSize = '0.875rem';
    errorDiv.style.marginTop = '5px';
    errorDiv.textContent = message;
    
    input.parentNode.appendChild(errorDiv);
}

function clearValidationError(input) {
    input.style.borderColor = '#e2e8f0';
    
    const errorDiv = input.parentNode.querySelector('.validation-error');
    if (errorDiv) {
        errorDiv.remove();
    }
}

// Form submission validation
function validateForm(form) {
    const inputs = form.querySelectorAll('input[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateInput(input)) {
            isValid = false;
        }
    });
    
    return isValid;
}

// Handle form submissions with validation
document.addEventListener('submit', function(e) {
    const form = e.target;
    
    if (!validateForm(form)) {
        e.preventDefault();
        showMessage('Please fix the validation errors before submitting', 'error');
        return false;
    }
});

// Auto-uppercase grid values
document.addEventListener('input', function(e) {
    if (e.target.name === 'grid1' || e.target.name === 'grid2') {
        e.target.value = e.target.value.toUpperCase();
    }
});

// Phone number input - only allow digits
document.addEventListener('input', function(e) {
    if (e.target.name === 'phoneNumber' || e.target.name === 'adminPhone') {
        e.target.value = e.target.value.replace(/\D/g, '');
    }
});

// Loading states for buttons
function setButtonLoading(button, loading = true) {
    if (loading) {
        button.disabled = true;
        button.dataset.originalText = button.textContent;
        button.textContent = 'Loading...';
        button.style.opacity = '0.7';
    } else {
        button.disabled = false;
        button.textContent = button.dataset.originalText || button.textContent;
        button.style.opacity = '1';
    }
}

// Enhanced fetch with loading states
async function fetchWithLoading(url, options = {}, button = null) {
    if (button) setButtonLoading(button, true);
    
    try {
        const response = await fetch(url, options);
        return response;
    } catch (error) {
        throw error;
    } finally {
        if (button) setButtonLoading(button, false);
    }
}

// Session check for protected pages
function checkSession() {
    const protectedPages = ['/user-dashboard', '/admin-dashboard'];
    const currentPath = window.location.pathname;
    
    if (protectedPages.includes(currentPath)) {
        // This will be handled by the server-side session check
        // Frontend just needs to handle redirects properly
        return true;
    }
    
    return false;
}

// Initialize session check on page load
document.addEventListener('DOMContentLoaded', function() {
    checkSession();
});

// Handle network errors gracefully
window.addEventListener('online', function() {
    showMessage('Connection restored', 'success');
});

window.addEventListener('offline', function() {
    showMessage('Connection lost. Please check your internet connection.', 'error');
});

// Prevent multiple form submissions
let formSubmitting = false;

document.addEventListener('submit', function(e) {
    if (formSubmitting) {
        e.preventDefault();
        return false;
    }
    
    formSubmitting = true;
    
    // Reset after 3 seconds
    setTimeout(() => {
        formSubmitting = false;
    }, 3000);
});

// Auto-focus first input on page load
document.addEventListener('DOMContentLoaded', function() {
    const firstInput = document.querySelector('input:not([type="hidden"])');
    if (firstInput && !firstInput.value) {
        setTimeout(() => {
            firstInput.focus();
        }, 100);
    }
});

// Utility function to format dates
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

// Utility function to copy text to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showMessage('Copied to clipboard!', 'success');
    }).catch(() => {
        showMessage('Failed to copy to clipboard', 'error');
    });
}

// Add copy functionality to generated passwords
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('copy-password')) {
        const password = e.target.dataset.password;
        copyToClipboard(password);
    }
});