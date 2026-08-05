var imageinput = document.getElementById("sora");
var nameinput = document.getElementById("name");
var emailinput = document.getElementById("email");
var phoneinput = document.getElementById("phone");
var addressinput = document.getElementById("address");
var selectinput = document.getElementById("select");
var notesinput = document.getElementById("notes");
var favoriteinput = document.getElementById("favoriteCheck");
var emergencyinput = document.getElementById("emergencyCheck");
var contactlist = [];
var currentIndex = -1;
if (localStorage.getItem(STORAGE_KEY) != null) {
  contactlist = loadContacts();
  display();
}

function readForm(fallbackImage) {
  return {
    image: imageinput.files[0]
      ? URL.createObjectURL(imageinput.files[0])
      : fallbackImage,
    name: nameinput.value,
    email: emailinput.value,
    phone: phoneinput.value,
    address: addressinput.value,
    group: selectinput.value,
    notes: notesinput.value,
    isFavorite: favoriteinput.checked,
    isEmergency: emergencyinput.checked,
  };
}

function validateForm() {
  var nameOk = validationName();
  var phoneOk = validationPhone();
  var emailOk = validationEmail();

  if (!nameOk) {
    showError("Missing Name", "Please enter a valid name.");
  }
  if (!phoneOk) {
    showError("Invalid Phone Number", "Please enter a valid phone number.");
  }
  if (!emailOk) {
    showError("Invalid Email", "Please enter a valid email address.");
  }

  return nameOk && phoneOk && emailOk;
}

function addContact() {
  if (!validateForm()) {
    return;
  }

  contactlist.push(readForm(null));
  saveContacts(contactlist);

  showSuccess("Added!", "Contact has been added successfully", {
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
  return validateField(nameinput, "msgName", /^[a-zA-Z][a-zA-Z0-9 _-]{2,19}$/);
}
function validationPhone() {
  return validateField(phoneinput, "msgPhone", /^01[0125][0-9]{8}$/);
}
function validationEmail() {
  return validateField(emailinput, "msgEmail", /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
}

function display() {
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

  document.getElementById("changeonce").innerHTML =
    statCardTemplate(
      "icon-total",
      "fa-solid fa-users",
      "TOTAL",
      contactlist.length,
    ) +
    statCardTemplate(
      "icon-favorites",
      "fa-solid fa-star",
      "FAVORITES",
      countfavourite,
    ) +
    statCardTemplate(
      "icon-emergency",
      "fa-solid fa-heart-pulse",
      "EMERGENCY",
      countemergency,
    );
  document.getElementById("manage").innerHTML =
    `Manage and organize your ${contactlist.length} contacts`;

  setSectionVisibility("greyypart", "cardsss", contactlist.length === 0);
  if (contactlist.length > 0) {
    renderList("cardsss", contactlist, () => true, contactCardTemplate);
  }

  setSectionVisibility("no-favorites", "mini-row-fav", countfavourite === 0);
  if (countfavourite > 0) {
    renderList(
      "fav-list-container",
      contactlist,
      (contact) => contact.isFavorite,
      (contact) =>
        miniContactRowTemplate(contact, "mini-row-fav", "mini-call-green"),
    );
  }

  setSectionVisibility("no-emergency", "mini-row-emerg", countemergency === 0);
  if (countemergency > 0) {
    renderList(
      "emergency-list-container",
      contactlist,
      (contact) => contact.isEmergency,
      (contact) =>
        miniContactRowTemplate(contact, "mini-row-emerg", "mini-call-red"),
    );
  }
}
function deleteContact(index) {
  confirmDelete(contactlist[index].name, function () {
    showSuccess("Deleted!", "Your contact has been deleted.");

    contactlist.splice(index, 1);
    saveContacts(contactlist);
    display();
  });
}

function preupdate(index) {
  currentIndex = index;
  imageinput.value = "";
  nameinput.value = contactlist[index].name;
  emailinput.value = contactlist[index].email;
  phoneinput.value = contactlist[index].phone;
  addressinput.value = contactlist[index].address;
  selectinput.value = contactlist[index].group;
  notesinput.value = contactlist[index].notes;
  favoriteinput.checked = contactlist[index].isFavorite;
  emergencyinput.checked = contactlist[index].isEmergency;

  var editModalEl = document.getElementById("addContactModal");
  var editModal = new bootstrap.Modal(editModalEl);
  editModal.show();
}
function updateContact() {
  contactlist[currentIndex] = readForm(contactlist[currentIndex].image);

  saveContacts(contactlist);

  showSuccess("Updated!", "Contact updated successfully.");

  display();
  clearForm();

  currentIndex = -1;
}
function searchContacts(searchTerm) {
  var term = searchTerm.toLowerCase();
  renderList(
    "cardsss",
    contactlist,
    (contact) =>
      contact.name.toLowerCase().includes(term) ||
      contact.phone.includes(searchTerm) ||
      contact.email.toLowerCase().includes(term),
    contactCardTemplate,
  );
}

function toggleContactFlag(index, flag) {
  contactlist[index][flag] = !contactlist[index][flag];
  saveContacts(contactlist);
  display();
}

function toggleFavorite(index) {
  toggleContactFlag(index, "isFavorite");
}
function toggleEmergency(index) {
  toggleContactFlag(index, "isEmergency");
}
