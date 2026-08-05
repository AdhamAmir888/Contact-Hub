var STORAGE_KEY = "contacts";

function loadContacts() {
  var stored = localStorage.getItem(STORAGE_KEY);
  return stored != null ? JSON.parse(stored) : [];
}

function saveContacts(contacts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

function showError(title, text) {
  Swal.fire({
    icon: "error",
    title: title,
    text: text,
    footer: '<a href="#">Why do I have this issue?</a>',
  });
}

function showSuccess(title, text, options) {
  Swal.fire(
    Object.assign(
      {
        icon: "success",
        title: title,
        text: text,
      },
      options,
    ),
  );
}

function confirmDelete(name, onConfirm) {
  Swal.fire({
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${name}? This action cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      onConfirm();
    }
  });
}

function validateField(input, messageId, regex) {
  var message = document.getElementById(messageId);
  var isValid = regex.test(input.value);

  input.classList.toggle("is-valid", isValid);
  input.classList.toggle("is-invalid", !isValid);
  message.classList.toggle("d-none", isValid);

  return isValid;
}

function setSectionVisibility(emptyId, contentId, isEmpty) {
  document.getElementById(emptyId).classList.toggle("d-none", !isEmpty);
  document.getElementById(contentId).classList.toggle("d-none", isEmpty);
}

function avatarContent(contact) {
  return contact.image
    ? `<img src="${contact.image}" alt="${contact.name}">`
    : contact.name.charAt(0);
}

function statCardTemplate(iconClass, icon, label, value) {
  return `<div class="stat-card">
            <div class="stat-icon ${iconClass}">
              <i class="${icon}"></i>
            </div>
            <div class="stat-info">
              <p class="stat-label">${label}</p>
              <h3 class="stat-number">${value}</h3>
            </div>
          </div>`;
}

function contactCardTemplate(contact, index) {
  return `<div class="contact-card">
        <div class="contact-card-top">
          <div class="contact-avatar">${avatarContent(contact)}</div>
          <div class="contact-main-info">
            <h3 class="contact-name">${contact.name}</h3>
            <div class="contact-line">
              <span class="icon-pill icon-pill-blue">
                <i class="fa-solid fa-phone"></i>
              </span>
              <span class="contact-text">${contact.phone}</span>
            </div>
          </div>
        </div>

        <div class="contact-line">
          <span class="icon-pill icon-pill-purple">
            <i class="fa-solid fa-envelope"></i>
          </span>
          <span class="contact-text">${contact.email}</span>
        </div>

        <div class="contact-line">
          <span class="icon-pill icon-pill-green">
            <i class="fa-solid fa-location-dot"></i>
          </span>
          <span class="contact-text">${contact.address}</span>
        </div>

        <div class="contact-card-footer">
          <div class="footer-left">
            <button class="footer-icon-btn footer-icon-active-green green-wara">
              <i class="fa-solid fa-phone"></i>
            </button>
            <button class="footer-icon-btn footer-icon-active-purple">
              <i class="fa-solid fa-envelope"></i>
            </button>
          </div>
          <div class="footer-right">
            <button class="footer-icon-btn footer-icon-starr" onclick="toggleFavorite(${index})">
              <i class="fa-solid fa-star"></i>
            </button>
            <button class="footer-icon-btn footer-icon-redd" onclick="toggleEmergency(${index})">
              <i class="fa-regular fa-heart"></i>
            </button>
            <button class="footer-icon-btn footer-icon-blue" onclick="preupdate(${index})">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button class="footer-icon-btn footer-icon-danger" onclick="deleteContact(${index})">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      </div>`;
}

function miniContactRowTemplate(contact, rowId, callBtnClass) {
  return `
<div id="${rowId}" class="mini-contact-row ">
            <div class="mini-avatar mini-avatar-pink">${avatarContent(contact)}</div>
                      <div class="mini-contact-info">
                        <p class="mini-contact-name">${contact.name}</p>
                        <p class="mini-contact-phone">${contact.phone}</p>
                      </div>
                      <button class="mini-call-btn ${callBtnClass}">
                        <i class="fa-solid fa-phone"></i>
                      </button>
                    </div>
          `;
}

function renderList(containerId, contacts, filter, templateFn) {
  var html = "";
  for (var i = 0; i < contacts.length; i++) {
    if (filter(contacts[i])) {
      html += templateFn(contacts[i], i);
    }
  }
  document.getElementById(containerId).innerHTML = html;
}
