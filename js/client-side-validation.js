// Client-side validation for the contact form: each field shows its error
// message when it loses focus, and the Send button stays disabled until all
// three fields are valid.

const EMAIL_PATTERN =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

function showError(errorId, isValid) {
  document.getElementById(errorId).style.display = isValid ? "none" : "block";
  return isValid;
}

function validateName() {
  const fname = document.getElementById("fname");
  return showError("fnameError", fname.value !== "");
}

function validateEmail() {
  const email = document.getElementById("email");
  return showError("emailError", EMAIL_PATTERN.test(email.value));
}

function validateMessage() {
  const message = document.getElementById("message");
  return showError("messageError", message.value !== "");
}

function validateForm() {
  const submit = document.getElementById("submit-btn");
  submit.disabled = !(validateName() && validateEmail() && validateMessage());
}

const fieldValidators = {
  fname: validateName,
  email: validateEmail,
  message: validateMessage,
};

for (const [fieldId, validateField] of Object.entries(fieldValidators)) {
  document.getElementById(fieldId).addEventListener("blur", () => {
    validateField();
    validateForm();
  });
}
