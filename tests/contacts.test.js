const {
  loadApp,
  fillForm,
  selectImage,
  validValues,
  contact,
} = require("./helpers/loadApp");

describe("startup", () => {
  test("starts with an empty list when localStorage has no contacts", () => {
    loadApp();
    expect(window.contactlist).toEqual([]);
    expect(document.getElementById("manage").innerHTML).toBe(
      "Manage and organize your 0 contacts",
    );
  });

  test("restores contacts from localStorage and renders them", () => {
    loadApp({ contacts: [contact({ name: "Restored" })] });

    expect(window.contactlist).toHaveLength(1);
    expect(document.getElementById("cardsss").innerHTML).toContain("Restored");
  });
});

describe("addContact", () => {
  test("stores the form values as a new contact", () => {
    const app = loadApp();
    fillForm(validValues());

    window.addContact();

    expect(window.contactlist).toEqual([
      {
        image: null,
        name: "Adham Amir",
        email: "adham@example.com",
        phone: "01012345678",
        address: "Cairo",
        group: "Family",
        notes: "a note",
        isFavorite: false,
        isEmergency: false,
      },
    ]);
    expect(app.storedContacts()).toEqual(window.contactlist);
  });

  test("appends to the existing contacts", () => {
    const app = loadApp({ contacts: [contact({ name: "First" })] });
    fillForm(validValues({ name: "Second" }));

    window.addContact();

    expect(window.contactlist.map((c) => c.name)).toEqual(["First", "Second"]);
    expect(app.storedContacts()).toHaveLength(2);
  });

  test("keeps the favorite and emergency flags", () => {
    loadApp();
    fillForm(validValues({ isFavorite: true, isEmergency: true }));

    window.addContact();

    expect(window.contactlist[0].isFavorite).toBe(true);
    expect(window.contactlist[0].isEmergency).toBe(true);
  });

  test("creates an object url for a selected image", () => {
    const app = loadApp();
    fillForm(validValues());
    selectImage("avatar.png");

    window.addContact();

    expect(window.contactlist[0].image).toBe("blob:avatar.png");
    expect(app.createdObjectUrls).toEqual([{ name: "avatar.png" }]);
  });

  test("reports a success alert and clears the form", () => {
    const app = loadApp();
    fillForm(validValues());

    window.addContact();

    expect(app.swal.calls).toHaveLength(1);
    expect(app.swal.calls[0]).toMatchObject({
      icon: "success",
      title: "Added!",
    });
    expect(document.getElementById("name").value).toBe("");
    expect(document.getElementById("phone").value).toBe("");
  });

  test("rejects an invalid name without storing anything", () => {
    const app = loadApp();
    fillForm(validValues({ name: "ab" }));

    window.addContact();

    expect(window.contactlist).toEqual([]);
    expect(window.localStorage.getItem("contacts")).toBeNull();
    expect(app.swal.calls).toEqual([
      expect.objectContaining({ icon: "error", title: "Missing Name" }),
    ]);
  });

  test("rejects an invalid phone number", () => {
    const app = loadApp();
    fillForm(validValues({ phone: "123" }));

    window.addContact();

    expect(window.contactlist).toEqual([]);
    expect(app.swal.calls).toEqual([
      expect.objectContaining({ title: "Invalid Phone Number" }),
    ]);
  });

  test("rejects an invalid email address", () => {
    const app = loadApp();
    fillForm(validValues({ email: "nope" }));

    window.addContact();

    expect(window.contactlist).toEqual([]);
    expect(app.swal.calls).toEqual([
      expect.objectContaining({ title: "Invalid Email" }),
    ]);
  });

  test("reports every invalid field at once", () => {
    const app = loadApp();
    fillForm(validValues({ name: "1", phone: "1", email: "1" }));

    window.addContact();

    expect(app.swal.calls.map((call) => call.title)).toEqual([
      "Missing Name",
      "Invalid Phone Number",
      "Invalid Email",
    ]);
  });
});

describe("clearForm", () => {
  test("resets every field and both checkboxes", () => {
    loadApp();
    fillForm(validValues({ isFavorite: true, isEmergency: true }));

    window.clearForm();

    for (const id of ["name", "email", "phone", "address", "select", "notes"]) {
      expect(document.getElementById(id).value).toBe("");
    }
    expect(document.getElementById("favoriteCheck").checked).toBe(false);
    expect(document.getElementById("emergencyCheck").checked).toBe(false);
  });
});

describe("saveContact", () => {
  test("adds a contact when no contact is being edited", () => {
    loadApp();
    fillForm(validValues({ name: "Added" }));

    window.saveContact();

    expect(window.contactlist.map((c) => c.name)).toEqual(["Added"]);
  });

  test("updates the edited contact instead of adding one", () => {
    loadApp({ contacts: [contact({ name: "Before" })] });
    window.preupdate(0);
    fillForm({ name: "After" });

    window.saveContact();

    expect(window.contactlist.map((c) => c.name)).toEqual(["After"]);
  });
});

describe("preupdate", () => {
  test("loads the contact into the form and opens the modal", () => {
    const app = loadApp({
      contacts: [
        contact({
          name: "Editable",
          email: "editable@example.com",
          phone: "01512345678",
          address: "Alexandria",
          group: "Work",
          notes: "call back",
          isFavorite: true,
          isEmergency: true,
        }),
      ],
    });

    window.preupdate(0);

    expect(document.getElementById("name").value).toBe("Editable");
    expect(document.getElementById("email").value).toBe("editable@example.com");
    expect(document.getElementById("phone").value).toBe("01512345678");
    expect(document.getElementById("address").value).toBe("Alexandria");
    expect(document.getElementById("select").value).toBe("Work");
    expect(document.getElementById("notes").value).toBe("call back");
    expect(document.getElementById("favoriteCheck").checked).toBe(true);
    expect(document.getElementById("emergencyCheck").checked).toBe(true);
    expect(window.currentIndex).toBe(0);
    expect(app.bootstrap.shown).toEqual([
      document.getElementById("addContactModal"),
    ]);
  });
});

describe("updateContact", () => {
  test("replaces the edited contact and resets the edit state", () => {
    const app = loadApp({
      contacts: [contact({ name: "Old" }), contact({ name: "Untouched" })],
    });
    window.preupdate(0);
    fillForm(validValues({ name: "New", isFavorite: true }));

    window.updateContact();

    expect(window.contactlist.map((c) => c.name)).toEqual(["New", "Untouched"]);
    expect(window.contactlist[0].isFavorite).toBe(true);
    expect(app.storedContacts()).toEqual(window.contactlist);
    expect(window.currentIndex).toBe(-1);
    expect(document.getElementById("name").value).toBe("");
    expect(app.swal.calls).toContainEqual(
      expect.objectContaining({ icon: "success", title: "Updated!" }),
    );
  });

  test("keeps the existing image when no new image is selected", () => {
    loadApp({ contacts: [contact({ image: "blob:existing.png" })] });
    window.preupdate(0);

    window.updateContact();

    expect(window.contactlist[0].image).toBe("blob:existing.png");
  });

  test("replaces the image when a new one is selected", () => {
    loadApp({ contacts: [contact({ image: "blob:existing.png" })] });
    window.preupdate(0);
    selectImage("new.png");

    window.updateContact();

    expect(window.contactlist[0].image).toBe("blob:new.png");
  });
});

describe("deleteContact", () => {
  test("removes the contact once the dialog is confirmed", async () => {
    const app = loadApp({
      contacts: [contact({ name: "Doomed" }), contact({ name: "Kept" })],
    });
    app.swal.nextResult = { isConfirmed: true };

    window.deleteContact(0);
    await Promise.resolve();

    expect(window.contactlist.map((c) => c.name)).toEqual(["Kept"]);
    expect(app.storedContacts()).toHaveLength(1);
    expect(app.swal.calls[0]).toMatchObject({
      icon: "warning",
      showCancelButton: true,
    });
    expect(app.swal.calls[0].text).toContain("Doomed");
  });

  test("keeps the contact when the dialog is dismissed", async () => {
    const app = loadApp({ contacts: [contact({ name: "Kept" })] });
    app.swal.nextResult = { isConfirmed: false };

    window.deleteContact(0);
    await Promise.resolve();

    expect(window.contactlist.map((c) => c.name)).toEqual(["Kept"]);
    expect(app.swal.calls).toHaveLength(1);
  });
});

describe("toggleFavorite", () => {
  test("flips the flag and persists it", () => {
    const app = loadApp({ contacts: [contact({ isFavorite: false })] });

    window.toggleFavorite(0);
    expect(window.contactlist[0].isFavorite).toBe(true);
    expect(app.storedContacts()[0].isFavorite).toBe(true);

    window.toggleFavorite(0);
    expect(window.contactlist[0].isFavorite).toBe(false);
    expect(app.storedContacts()[0].isFavorite).toBe(false);
  });

  test("only affects the given contact", () => {
    loadApp({ contacts: [contact(), contact()] });

    window.toggleFavorite(1);

    expect(window.contactlist.map((c) => c.isFavorite)).toEqual([false, true]);
  });
});

describe("toggleEmergency", () => {
  test("flips the flag and persists it", () => {
    const app = loadApp({ contacts: [contact({ isEmergency: false })] });

    window.toggleEmergency(0);
    expect(window.contactlist[0].isEmergency).toBe(true);
    expect(app.storedContacts()[0].isEmergency).toBe(true);

    window.toggleEmergency(0);
    expect(window.contactlist[0].isEmergency).toBe(false);
  });

  test("only affects the given contact", () => {
    loadApp({ contacts: [contact(), contact()] });

    window.toggleEmergency(1);

    expect(window.contactlist.map((c) => c.isEmergency)).toEqual([false, true]);
  });
});
