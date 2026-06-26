// Configuración - REEMPLAZA CON TU URL DE GOOGLE APPS SCRIPT
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzsIr2DOw6S-ek6wgj1FazPF5BCYPkmf0LAMqWvdxbaL4ukNuVGyuFEZGvH6ke4CCuN/exec';
const formulario = document.getElementById('formularioInscripcion');
const comprobanteInput = document.getElementById('comprobante');
const fileNameDisplay = document.getElementById('fileName');
const submitBtn = document.getElementById('submitBtn');
const successMessage = document.getElementById('successMessage');
const alertMessage = document.getElementById('alertMessage');

formulario.addEventListener('submit', handleSubmit);
comprobanteInput.addEventListener('change', handleFileSelect);

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        fileNameDisplay.textContent = `📄 Archivo seleccionado: ${file.name}`;
        fileNameDisplay.classList.add('show');
        
        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
            showError('comprobante', 'El archivo es demasiado grande. Máximo 10MB.');
            comprobanteInput.value = '';
            fileNameDisplay.classList.remove('show');
            return;
        }
        
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
            showError('comprobante', 'Solo se permiten archivos PDF, JPG, JPEG o PNG.');
            comprobanteInput.value = '';
            fileNameDisplay.classList.remove('show');
            return;
        }
        
        clearError('comprobante');
    }
}

async function handleSubmit(e) {
    e.preventDefault();
    
    alertMessage.classList.remove('show');
    successMessage.classList.remove('show');
    
    if (!validateForm()) {
        return;
    }
    
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Enviando...';
    
    try {
        const formData = new FormData(formulario);
        
        const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
            method: 'POST',
            body: formData,
            mode: 'no-cors'
        });
        
        showSuccess();
        
        formulario.reset();
        fileNameDisplay.classList.remove('show');
        
        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Enviar Inscripción';
        }, 3000);
        
    } catch (error) {
        console.error('Error:', error);
        showErrorAlert('Hubo un error al enviar el formulario. Por favor, intenta de nuevo.');
        
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar Inscripción';
    }
}

function validateForm() {
    let isValid = true;
    const fields = ['nombres', 'apellidos', 'documento', 'telefono', 'email', 'institucion', 'categoria', 'comprobante'];
    
    fields.forEach(field => {
        const input = document.getElementById(field);
        
        if (!input.value.trim()) {
            showError(field, 'Este campo es requerido');
            isValid = false;
        } else {
            clearError(field);
            
            if (field === 'email' && !isValidEmail(input.value)) {
                showError(field, 'Por favor ingresa un correo válido');
                isValid = false;
            }
            
            if (field === 'telefono' && !isValidPhone(input.value)) {
                showError(field, 'Por favor ingresa un teléfono válido');
                isValid = false;
            }
        }
    });
    
    return isValid;
}

function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function isValidPhone(phone) {
    const regex = /^[\d\s\-\+\(\)]+$/;
    return phone.length >= 7 && regex.test(phone);
}

function showError(fieldName, message) {
    const input = document.getElementById(fieldName);
    const errorElement = document.getElementById(`error-${fieldName}`);
    
    input.classList.add('error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

function clearError(fieldName) {
    const input = document.getElementById(fieldName);
    const errorElement = document.getElementById(`error-${fieldName}`);
    
    input.classList.remove('error');
    if (errorElement) {
        errorElement.classList.remove('show');
    }
}

function showSuccess() {
    successMessage.classList.add('show');
    setTimeout(() => {
        successMessage.classList.remove('show');
    }, 5000);
}

function showErrorAlert(message) {
    alertMessage.textContent = message;
    alertMessage.classList.add('show');
}

document.querySelectorAll('input, select').forEach(input => {
    input.addEventListener('input', () => {
        if (input.classList.contains('error')) {
            clearError(input.id);
        }
    });
});