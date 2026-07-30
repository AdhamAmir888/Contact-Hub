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
if (localStorage.getItem("contacts") != null) {
  contactlist = JSON.parse(localStorage.getItem("contacts"));
  display();
}

function addContact() {
  var nameOk = validationName();
  var phoneOk = validationPhone();
  var emailOk = validationEmail();

  if (!nameOk) {
    Swal.fire({
      icon: "error",
      title: "Missing Name",
      text: "Please enter a valid name.",
      footer: '<a href="#">Why do I have this issue?</a>',
    });
  }
  if (!phoneOk) {
    Swal.fire({
      icon: "error",
      title: "Invalid Phone Number",
      text: "Please enter a valid phone number.",
      footer: '<a href="#">Why do I have this issue?</a>',
    });
  }
  if (!emailOk) {
    Swal.fire({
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
    image: imageinput.files[0]
      ? URL.createObjectURL(imageinput.files[0])
      : null,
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
  localStorage.setItem("contacts", JSON.stringify(contactlist));

  Swal.fire({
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
// function setAddMode() {
//   var modalTitle = document.getElementById("addContactModalLabel");
//   var saveBtn = document.getElementById("saveContactBtn");
//   modalTitle.textContent = "Add New Contact";}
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
  var msgName = document.getElementById("msgName");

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
  var msgPhone = document.getElementById("msgPhone");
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
  var msgEmail = document.getElementById("msgEmail");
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

function display() {
  var cartoonaonce = "";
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
  cartoonaonce = ` <div class="stat-card">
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
  document.getElementById("changeonce").innerHTML = cartoonaonce;
  document.getElementById("manage").innerHTML =
    `Manage and organize your ${contactlist.length} contacts`;
  if (contactlist.length === 0) {
    document.getElementById("greyypart").classList.remove("d-none");
    document.getElementById("cardsss").classList.add("d-none");
  } else {
    document.getElementById("greyypart").classList.add("d-none");
    document.getElementById("cardsss").classList.remove("d-none");
    for (var i = 0; i < contactlist.length; i++) {
      cartoona += `<div class="contact-card">
        <div class="contact-card-top">
          <div class="contact-avatar"> ${contactlist[i].image ? `<img src="${contactlist[i].image}" alt="${contactlist[i].name}">` : contactlist[i].name.charAt(0)}
</div>
          <div class="contact-main-info">
            <h3 class="contact-name">${contactlist[i].name}</h3>
            <div class="contact-line">
              <span class="icon-pill icon-pill-blue">
                <i class="fa-solid fa-phone"></i>
              </span>
              <span class="contact-text">${contactlist[i].phone}</span>
            </div>
          </div>
        </div>

        <div class="contact-line">
          <span class="icon-pill icon-pill-purple">
            <i class="fa-solid fa-envelope"></i>
          </span>
          <span class="contact-text">${contactlist[i].email}</span>
        </div>

        <div class="contact-line">
          <span class="icon-pill icon-pill-green">
            <i class="fa-solid fa-location-dot"></i>
          </span>
          <span class="contact-text">${contactlist[i].address}</span>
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
            <button class="footer-icon-btn footer-icon-starr" onclick="toggleFavorite(${i})">
              <i class="fa-solid fa-star"></i>
            </button>
            <button class="footer-icon-btn footer-icon-redd"onclick="toggleEmergency(${i})">
                <i class="fa-regular fa-heart"></i>
                </button>
                <button class="footer-icon-btn footer-icon-blue" onclick="preupdate(${i})">
                <i class="fa-solid fa-pen"></i>
                </button>
                <button class="footer-icon-btn footer-icon-danger" onclick="deleteContact(${i})">
                <i class="fa-solid fa-trash"></i>
                </button>
          </div>
        </div>
      </div>`;
    }
    document.getElementById("cardsss").innerHTML = cartoona;
  }
  if (countfavourite === 0) {
    document.getElementById("no-favorites").classList.remove("d-none");
    document.getElementById("mini-row-fav").classList.add("d-none");
  } else {
    document.getElementById("no-favorites").classList.add("d-none");
    document.getElementById("mini-row-fav").classList.remove("d-none");
    for (var i = 0; i < contactlist.length; i++) {
      if (contactlist[i].isFavorite) {
        cartoonafav += `
<div id="mini-row-fav" class="mini-contact-row ">
            <div class="mini-avatar mini-avatar-pink"> ${contactlist[i].image ? `<img src="${contactlist[i].image}" alt="${contactlist[i].name}">` : contactlist[i].name.charAt(0)}</div>
                      <div class="mini-contact-info">
                        <p class="mini-contact-name">${contactlist[i].name}</p>
                        <p class="mini-contact-phone">${contactlist[i].phone}</p>
                      </div>
                      <button class="mini-call-btn mini-call-green">
                        <i class="fa-solid fa-phone"></i>
                      </button>
                    </div>
          `;
      }
    }
    document.getElementById("fav-list-container").innerHTML = cartoonafav;
  }
  if (countemergency === 0) {
    document.getElementById("no-emergency").classList.remove("d-none");
    document.getElementById("mini-row-emerg").classList.add("d-none");
  } else {
    document.getElementById("no-emergency").classList.add("d-none");
    document.getElementById("mini-row-emerg").classList.remove("d-none");
    for (var i = 0; i < contactlist.length; i++) {
      if (contactlist[i].isEmergency) {
        cartoonemerg += `
<div id="mini-row-emerg" class="mini-contact-row ">
            <div class="mini-avatar mini-avatar-pink"> ${contactlist[i].image ? `<img src="${contactlist[i].image}" alt="${contactlist[i].name}">` : contactlist[i].name.charAt(0)}</div>
                      <div class="mini-contact-info">
                        <p class="mini-contact-name">${contactlist[i].name}</p>
                        <p class="mini-contact-phone">${contactlist[i].phone}</p>
                      </div>
                      <button class="mini-call-btn mini-call-red">
                        <i class="fa-solid fa-phone"></i>
                      </button>
                    </div>
          `;
      }
    }
    document.getElementById("emergency-list-container").innerHTML =
      cartoonemerg;
  }
}
function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${contactlist[index].name}? This action cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      Swal.fire({
        title: "Deleted!",
        text: "Your contact has been deleted.",
        icon: "success",
      });

      contactlist.splice(index, 1);
      localStorage.setItem("contacts", JSON.stringify(contactlist));
      display();
    }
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
  var contact = {
    image: imageinput.files[0]
      ? URL.createObjectURL(imageinput.files[0])
      : contactlist[currentIndex].image,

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

  localStorage.setItem("contacts", JSON.stringify(contactlist));

  Swal.fire({
    title: "Updated!",
    text: "Contact updated successfully.",
    icon: "success",
  });

  display();
  clearForm();

  currentIndex = -1;
}
function searchContacts(searchTerm) {
  var cartoona = "";
  for (var i = 0; i < contactlist.length; i++) {
    if (
      contactlist[i].name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contactlist[i].phone.includes(searchTerm) ||
      contactlist[i].email.toLowerCase().includes(searchTerm.toLowerCase())
    ) {
      cartoona += `<div class="contact-card">
        <div class="contact-card-top">
          <div class="contact-avatar"> ${contactlist[i].image ? `<img src="${contactlist[i].image}" alt="${contactlist[i].name}">` : contactlist[i].name.charAt(0)}
            </div>
          <div class="contact-main-info">
            <h3 class="contact-name">${contactlist[i].name}</h3>
            <div class="contact-line">
              <span class="icon-pill icon-pill-blue">
                <i class="fa-solid fa-phone"></i>
              </span>
              <span class="contact-text">${contactlist[i].phone}</span>
            </div>
          </div>
        </div>

        <div class="contact-line">
          <span class="icon-pill icon-pill-purple">
            <i class="fa-solid fa-envelope"></i>
          </span>
          <span class="contact-text">${contactlist[i].email}</span>
        </div>

        <div class="contact-line">
          <span class="icon-pill icon-pill-green">
            <i class="fa-solid fa-location-dot"></i>
          </span>
          <span class="contact-text">${contactlist[i].address}</span>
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
            <button class="footer-icon-btn footer-icon-starr" onclick="toggleFavorite(${i})">
              <i class="fa-solid fa-star"></i>
            </button>
            <button class="footer-icon-btn footer-icon-redd" onclick="toggleEmergency(${i})">
                <i class="fa-regular fa-heart"></i>
                </button>
                <button class="footer-icon-btn footer-icon-blue" onclick="preupdate(${i})">
                <i class="fa-solid fa-pen"></i>
                </button>
                <button class="footer-icon-btn footer-icon-danger" onclick="deleteContact(${i})">
                <i class="fa-solid fa-trash"></i>
                </button>
          </div>
        </div>
      </div>`;
    }
  }
  document.getElementById("cardsss").innerHTML = cartoona;
}

function toggleFavorite(index) {
  contactlist[index].isFavorite = !contactlist[index].isFavorite;
  localStorage.setItem("contacts", JSON.stringify(contactlist));
  display();
}
function toggleEmergency(index) {
  contactlist[index].isEmergency = !contactlist[index].isEmergency;
  localStorage.setItem("contacts", JSON.stringify(contactlist));
  display();
}
