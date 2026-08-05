var STORAGE_KEY = "contacts";
var CORRUPT_BACKUP_KEY = "contacts_corrupt_backup";

function getElement(id) {
  var element = document.getElementById(id);
  if (!element) {
    throw new Error('Missing required element with id "' + id + '"');
  }
  return element;
}

var imageinput = getElement("sora");
var nameinput = getElement("name");
var emailinput = getElement("email");
var phoneinput = getElement("phone");
var addressinput = getElement("address");
var selectinput = getElement("select");
var notesinput = getElement("notes");
var favoriteinput = getElement("favoriteCheck");
var emergencyinput = getElement("emergencyCheck");
var contactlist = [];
var currentIndex = -1;

function notify(options) {
  if (typeof Swal !== "undefined") {
    return Swal.fire(options);
  }
  window.alert(
    (options.title ? options.title + "\n\n" : "") + (options.text || ""),
  );
  return Promise.resolve({ isConfirmed: true });
}

function confirmAction(options) {
  if (typeof Swal !== "undefined") {
    return Swal.fire(options);
  }
  var accepted = window.confirm(
    (options.title ? options.title + "\n\n" : "") + (options.text || ""),
  );
  return Promise.resolve({ isConfirmed: accepted });
}

function reportError(title, error) {
  console.error(title, error);
  notify({
    icon: "error",
    title: title,
    text: error && error.message ? error.message : String(error),
  });
}

function normalizeContact(raw) {
  return {
    image: typeof raw.image === "string" ? raw.image : null,
    name: typeof raw.name === "string" ? raw.name : "",
    email: typeof raw.email === "string" ? raw.email : "",
    phone: typeof raw.phone === "string" ? raw.phone : "",
    address: typeof raw.address === "string" ? raw.address : "",
    group: typeof raw.group === "string" ? raw.group : "",
    notes: typeof raw.notes === "string" ? raw.notes : "",
    isFavorite: raw.isFavorite === true,
    isEmergency: raw.isEmergency === true,
  };
}

function loadContacts() {
  var stored;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    reportError("Storage unavailable", error);
    return [];
  }
  if (stored === null) {
    return [];
  }
  var parsed;
  try {
    parsed = JSON.parse(stored);
  } catch (error) {
    handleCorruptStorage(stored, error);
    return [];
  }
  if (!Array.isArray(parsed)) {
    handleCorruptStorage(stored, new Error("Stored contacts are not a list."));
    return [];
  }
  return parsed
    .filter(function (raw) {
      return raw !== null && typeof raw === "object";
    })
    .map(normalizeContact);
}

function handleCorruptStorage(stored, error) {
  console.error("Could not read saved contacts", error);
  try {
    localStorage.setItem(CORRUPT_BACKUP_KEY, stored);
    localStorage.removeItem(STORAGE_KEY);
  } catch (backupError) {
    console.error("Could not back up corrupted contacts", backupError);
  }
  notify({
    icon: "error",
    title: "Could not read saved contacts",
    text:
      "Your saved contacts could not be read and were kept aside under " +
      CORRUPT_BACKUP_KEY +
      ". Starting with an empty list.",
  });
}

function persistContacts() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contactlist));
  } catch (error) {
    throw new Error(
      "Contacts could not be saved: " +
        (error && error.message ? error.message : String(error)),
    );
  }
}

function getContact(index) {
  if (
    typeof index !== "number" ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= contactlist.length
  ) {
    throw new RangeError("No contact exists at position " + index + ".");
  }
  return contactlist[index];
}

function createObjectUrl(file) {
  try {
    return URL.createObjectURL(file);
  } catch (error) {
    console.error("Could not read the selected image", error);
    notify({
      icon: "warning",
      title: "Image ignored",
      text: "The selected image could not be read, so the contact was saved without it.",
    });
    return null;
  }
}

function selectedImageUrl() {
  var file = imageinput.files && imageinput.files[0];
  return file ? createObjectUrl(file) : null;
}

function addContact() {
  var nameOk = validationName();
  var phoneOk = validationPhone();
  var emailOk = validationEmail();

  if (!nameOk) {
    notify({
      icon: "error",
      title: "Missing Name",
      text: "Please enter a valid name.",
      footer: '<a href="#">Why do I have this issue?</a>',
    });
  }
  if (!phoneOk) {
    notify({
      icon: "error",
      title: "Invalid Phone Number",
      text: "Please enter a valid phone number.",
      footer: '<a href="#">Why do I have this issue?</a>',
    });
  }
  if (!emailOk) {
    notify({
      icon: "error",
      title: "Invalid Email",
      text: "Please enter a valid email address.",
      footer: '<a href="#">Why do I have this issue?</a>',
    });
  }

  if (!nameOk || !phoneOk || !emailOk) {
    return;
  }

  var contact = {
    image: selectedImageUrl(),
    name: nameinput.value,
    email: emailinput.value,
    phone: phoneinput.value,
    address: addressinput.value,
    group: selectinput.value,
    notes: notesinput.value,
    isFavorite: favoriteinput.checked,
    isEmergency: emergencyinput.checked,
  };

  contactlist.push(contact);
  try {
    persistContacts();
  } catch (error) {
    contactlist.pop();
    reportError("Contact not added", error);
    return;
  }

  notify({
    title: "Added!",
    icon: "success",
    text: "Contact has been added successfully",
    draggable: true,
  });

  clearForm();
  display();
}
function clearForm() {
  imageinput.value = "";
  nameinput.value = "";
  emailinput.value = "";
  phoneinput.value = "";
  addressinput.value = "";
  selectinput.value = "";
  notesinput.value = "";
  favoriteinput.checked = false;
  emergencyinput.checked = false;
}
function saveContact() {
  if (currentIndex === -1) {
    addContact();
  } else {
    updateContact();
  }
}
function validationName() {
  var regex = /^[a-zA-Z][a-zA-Z0-9 _-]{2,19}$/;
  var name = nameinput.value;
  var msgName = getElement("msgName");

  if (regex.test(name)) {
    nameinput.classList.add("is-valid");
    nameinput.classList.remove("is-invalid");
    msgName.classList.add("d-none");
    return true;
  } else {
    nameinput.classList.add("is-invalid");
    nameinput.classList.remove("is-valid");
    msgName.classList.remove("d-none");
    return false;
  }
}
function validationPhone() {
  var regex = /^01[0125][0-9]{8}$/;
  var phone = phoneinput.value;
  var msgPhone = getElement("msgPhone");
  if (regex.test(phone)) {
    phoneinput.classList.add("is-valid");
    phoneinput.classList.remove("is-invalid");
    msgPhone.classList.add("d-none");
    return true;
  } else {
    phoneinput.classList.add("is-invalid");
    phoneinput.classList.remove("is-valid");
    msgPhone.classList.remove("d-none");
    return false;
  }
}
function validationEmail() {
  var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var email = emailinput.value;
  var msgEmail = getElement("msgEmail");
  if (regex.test(email)) {
    emailinput.classList.add("is-valid");
    emailinput.classList.remove("is-invalid");
    msgEmail.classList.add("d-none");
    return true;
  } else {
    emailinput.classList.add("is-invalid");
    emailinput.classList.remove("is-valid");
    msgEmail.classList.remove("d-none");
    return false;
  }
}

function avatarMarkup(contact) {
  if (contact.image) {
    return `<img src="${contact.image}" alt="${contact.name}" onerror="handleAvatarError(this)">`;
  }
  return contact.name.charAt(0);
}

function handleAvatarError(image) {
  var container = image.parentElement;
  console.error("Avatar image could not be loaded", image.src);
  if (container) {
    container.textContent = (image.alt || "").charAt(0);
  }
}

function contactCardMarkup(contact, index) {
  return `<div class="contact-card">
        <div class="contact-card-top">
          <div class="contact-avatar"> ${avatarMarkup(contact)}
</div>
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
            <button
              class="footer-icon-btn footer-icon-active-green green-wara"
            >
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

function miniRowMarkup(contact, rowId, avatarColorClass, callColorClass) {
  return `
<div id="${rowId}" class="mini-contact-row ">
            <div class="mini-avatar ${avatarColorClass}"> ${avatarMarkup(contact)}</div>
                      <div class="mini-contact-info">
                        <p class="mini-contact-name">${contact.name}</p>
                        <p class="mini-contact-phone">${contact.phone}</p>
                      </div>
                      <button class="mini-call-btn ${callColorClass}">
                        <i class="fa-solid fa-phone"></i>
                      </button>
                    </div>
          `;
}

function display() {
  var cartoona = "";
  var cartoonafav = "";
  var cartoonemerg = "";
  var countfavourite = 0;
  var countemergency = 0;
  for (var i = 0; i < contactlist.length; i++) {
    if (contactlist[i].isFavorite) {
      countfavourite++;
    }
    if (contactlist[i].isEmergency) {
      countemergency++;
    }
  }
  var cartoonaonce = ` <div class="stat-card">
            <div class="stat-icon icon-total">
              <i class="fa-solid fa-users"></i>
            </div>
            <div class="stat-info">
              <p class="stat-label">TOTAL</p>
              <h3 class="stat-number">${contactlist.length}</h3>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon icon-favorites">
              <i class="fa-solid fa-star"></i>
            </div>
            <div class="stat-info">
              <p class="stat-label">FAVORITES</p>
              <h3 class="stat-number">${countfavourite}</h3>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon icon-emergency">
              <i class="fa-solid fa-heart-pulse"></i>
            </div>
            <div class="stat-info">
              <p class="stat-label">EMERGENCY</p>
              <h3 class="stat-number">${countemergency}</h3>
            </div>
          </div>`;
  getElement("changeonce").innerHTML = cartoonaonce;
  getElement("manage").innerHTML =
    `Manage and organize your ${contactlist.length} contacts`;
  if (contactlist.length === 0) {
    getElement("greyypart").classList.remove("d-none");
    getElement("cardsss").classList.add("d-none");
  } else {
    getElement("greyypart").classList.add("d-none");
    getElement("cardsss").classList.remove("d-none");
    for (var i = 0; i < contactlist.length; i++) {
      cartoona += contactCardMarkup(contactlist[i], i);
    }
    getElement("cardsss").innerHTML = cartoona;
  }
  if (countfavourite === 0) {
    getElement("no-favorites").classList.remove("d-none");
    getElement("mini-row-fav").classList.add("d-none");
  } else {
    getElement("no-favorites").classList.add("d-none");
    getElement("mini-row-fav").classList.remove("d-none");
    for (var i = 0; i < contactlist.length; i++) {
      if (contactlist[i].isFavorite) {
        cartoonafav += miniRowMarkup(
          contactlist[i],
          "mini-row-fav",
          "mini-avatar-pink",
          "mini-call-green",
        );
      }
    }
    getElement("fav-list-container").innerHTML = cartoonafav;
  }
  if (countemergency === 0) {
    getElement("no-emergency").classList.remove("d-none");
    getElement("mini-row-emerg").classList.add("d-none");
  } else {
    getElement("no-emergency").classList.add("d-none");
    getElement("mini-row-emerg").classList.remove("d-none");
    for (var i = 0; i < contactlist.length; i++) {
      if (contactlist[i].isEmergency) {
        cartoonemerg += miniRowMarkup(
          contactlist[i],
          "mini-row-emerg",
          "mini-avatar-pink",
          "mini-call-red",
        );
      }
    }
    getElement("emergency-list-container").innerHTML = cartoonemerg;
  }
}

function refresh() {
  try {
    display();
  } catch (error) {
    reportError("Could not update the page", error);
  }
}

function deleteContact(index) {
  var contact;
  try {
    contact = getContact(index);
  } catch (error) {
    reportError("Contact not found", error);
    return;
  }

  confirmAction({
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${contact.name}? This action cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  })
    .then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      var removed = contactlist.splice(index, 1);
      try {
        persistContacts();
      } catch (error) {
        contactlist.splice(index, 0, removed[0]);
        reportError("Contact not deleted", error);
        return;
      }

      notify({
        title: "Deleted!",
        text: "Your contact has been deleted.",
        icon: "success",
      });
      refresh();
    })
    .catch((error) => {
      reportError("Could not delete the contact", error);
    });
}

function preupdate(index) {
  var contact;
  try {
    contact = getContact(index);
  } catch (error) {
    reportError("Contact not found", error);
    return;
  }

  currentIndex = index;
  imageinput.value = "";
  nameinput.value = contact.name;
  emailinput.value = contact.email;
  phoneinput.value = contact.phone;
  addressinput.value = contact.address;
  selectinput.value = contact.group;
  notesinput.value = contact.notes;
  favoriteinput.checked = contact.isFavorite;
  emergencyinput.checked = contact.isEmergency;

  if (typeof bootstrap === "undefined" || !bootstrap.Modal) {
    currentIndex = -1;
    reportError(
      "Could not open the edit form",
      new Error("Bootstrap failed to load, so the modal cannot be shown."),
    );
    return;
  }

  try {
    new bootstrap.Modal(getElement("addContactModal")).show();
  } catch (error) {
    currentIndex = -1;
    reportError("Could not open the edit form", error);
  }
}
function updateContact() {
  var previous;
  try {
    previous = getContact(currentIndex);
  } catch (error) {
    currentIndex = -1;
    reportError("Contact not found", error);
    return;
  }

  var nameOk = validationName();
  var phoneOk = validationPhone();
  var emailOk = validationEmail();
  if (!nameOk || !phoneOk || !emailOk) {
    notify({
      icon: "error",
      title: "Invalid contact details",
      text: "Please fix the highlighted fields before saving.",
    });
    return;
  }

  var contact = {
    image: selectedImageUrl() || previous.image,
    name: nameinput.value,
    email: emailinput.value,
    phone: phoneinput.value,
    address: addressinput.value,
    group: selectinput.value,
    notes: notesinput.value,
    isFavorite: favoriteinput.checked,
    isEmergency: emergencyinput.checked,
  };

  contactlist[currentIndex] = contact;
  try {
    persistContacts();
  } catch (error) {
    contactlist[currentIndex] = previous;
    reportError("Contact not updated", error);
    return;
  }

  notify({
    title: "Updated!",
    text: "Contact updated successfully.",
    icon: "success",
  });

  refresh();
  clearForm();

  currentIndex = -1;
}
function searchContacts(searchTerm) {
  var cartoona = "";
  var term = String(searchTerm == null ? "" : searchTerm).toLowerCase();
  for (var i = 0; i < contactlist.length; i++) {
    if (
      contactlist[i].name.toLowerCase().includes(term) ||
      contactlist[i].phone.toLowerCase().includes(term) ||
      contactlist[i].email.toLowerCase().includes(term)
    ) {
      cartoona += contactCardMarkup(contactlist[i], i);
    }
  }
  try {
    getElement("cardsss").innerHTML = cartoona;
  } catch (error) {
    reportError("Could not show the search results", error);
  }
}

function toggleFlag(index, flag, title) {
  var contact;
  try {
    contact = getContact(index);
  } catch (error) {
    reportError("Contact not found", error);
    return;
  }

  contact[flag] = !contact[flag];
  try {
    persistContacts();
  } catch (error) {
    contact[flag] = !contact[flag];
    reportError(title, error);
    return;
  }
  refresh();
}

function toggleFavorite(index) {
  toggleFlag(index, "isFavorite", "Favorite not changed");
}
function toggleEmergency(index) {
  toggleFlag(index, "isEmergency", "Emergency flag not changed");
}

contactlist = loadContacts();
refresh();
