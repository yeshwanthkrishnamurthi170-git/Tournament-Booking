// Contact functionality
document.addEventListener('DOMContentLoaded', function() {
    setupContactForm();
});

function setupContactForm() {
    document.getElementById('contactForm').addEventListener('submit', handleContactSubmit);
}

async function handleContactSubmit(event) {
    event.preventDefault();
    
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const subject = document.getElementById('contactSubject').value;
    const message = document.getElementById('contactMessage').value;
    
    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, subject, message })
        });
        
        if (response.ok) {
            alert('Message sent successfully! We will get back to you soon.');
            document.getElementById('contactForm').reset();
        } else {
            const error = await response.json();
            alert('Failed to send message: ' + error.error);
        }
    } catch (error) {
        console.error('Contact form error:', error);
        alert('Failed to send message. Please try again.');
    }
}