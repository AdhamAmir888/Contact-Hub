const fs = require("fs");
const path = require("path");

const { createInstrumenter } = require("istanbul-lib-instrument");

const ROOT = path.join(__dirname, "..", "..");
const MAIN_PATH = path.join(ROOT, "js", "main.js");
const INDEX_HTML = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

// main.js is a plain browser script that the page loads via a <script> tag
// instead of importing, so it is instrumented here to keep it in the coverage
// report, then evaluated in the jsdom window by loadApp().
const MAIN_JS = createInstrumenter({
  coverageVariable: "__coverage__",
  esModules: false,
}).instrumentSync(fs.readFileSync(MAIN_PATH, "utf8"), MAIN_PATH);

function createSwalMock() {
  const swal = {
    calls: [],
    // Result the next fire() call resolves with, used by confirmation dialogs.
    nextResult: { isConfirmed: true },
    fire(options) {
      swal.calls.push(options);
      return Promise.resolve(swal.nextResult);
    },
  };
  return swal;
}

function createBootstrapMock() {
  const shown = [];
  class Modal {
    constructor(element) {
      this.element = element;
      Modal.instances.push(this);
    }
    show() {
      shown.push(this.element);
    }
    hide() {}
  }
  Modal.instances = [];
  return { Modal, shown };
}

/**
 * Loads index.html markup and js/main.js into the jsdom document, with the
 * third-party globals main.js depends on replaced by mocks.
 *
 * @param {object} [options]
 * @param {Array|null} [options.contacts] contacts to seed localStorage with
 * @returns {object} handles for the loaded app
 */
function loadApp(options = {}) {
  const { contacts = null } = options;

  window.localStorage.clear();
  if (contacts !== null) {
    window.localStorage.setItem("contacts", JSON.stringify(contacts));
  }

  document.documentElement.innerHTML = INDEX_HTML.replace(
    /<script[\s\S]*?<\/script>/g,
    "",
  );

  const swal = createSwalMock();
  const bootstrap = createBootstrapMock();
  const createdObjectUrls = [];

  window.Swal = swal;
  window.bootstrap = bootstrap;
  window.URL.createObjectURL = (file) => {
    createdObjectUrls.push(file);
    return `blob:${file.name}`;
  };

  window.eval(MAIN_JS);

  return {
    swal,
    bootstrap,
    createdObjectUrls,
    storedContacts: () => JSON.parse(window.localStorage.getItem("contacts")),
  };
}

/** Fills the contact form inputs with the given values. */
function fillForm(values = {}) {
  const set = (id, value) => {
    if (value !== undefined) document.getElementById(id).value = value;
  };
  set("name", values.name);
  set("email", values.email);
  set("phone", values.phone);
  set("address", values.address);
  set("select", values.group);
  set("notes", values.notes);
  if (values.isFavorite !== undefined) {
    document.getElementById("favoriteCheck").checked = values.isFavorite;
  }
  if (values.isEmergency !== undefined) {
    document.getElementById("emergencyCheck").checked = values.isEmergency;
  }
}

/** Attaches a fake selected file to the hidden image input. */
function selectImage(name) {
  const input = document.getElementById("sora");
  Object.defineProperty(input, "files", {
    configurable: true,
    value: [{ name }],
  });
}

/** A valid contact form payload, overridable per field. */
function validValues(overrides = {}) {
  return {
    name: "Adham Amir",
    email: "adham@example.com",
    phone: "01012345678",
    address: "Cairo",
    group: "Family",
    notes: "a note",
    isFavorite: false,
    isEmergency: false,
    ...overrides,
  };
}

/** A stored contact object, overridable per field. */
function contact(overrides = {}) {
  return {
    image: null,
    name: "Stored Person",
    email: "stored@example.com",
    phone: "01112223334",
    address: "Giza",
    group: "Friends",
    notes: "",
    isFavorite: false,
    isEmergency: false,
    ...overrides,
  };
}

module.exports = { loadApp, fillForm, selectImage, validValues, contact };
