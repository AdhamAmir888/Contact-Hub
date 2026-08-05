const { loadApp, contact } = require("./helpers/loadApp");

const isHidden = (id) =>
  document.getElementById(id).classList.contains("d-none");

describe("display with no contacts", () => {
  beforeEach(() => {
    loadApp();
    window.display();
  });

  test("shows zero in every stat card", () => {
    const numbers = [
      ...document.getElementById("changeonce").querySelectorAll(".stat-number"),
    ].map((el) => el.textContent);
    expect(numbers).toEqual(["0", "0", "0"]);
  });

  test("shows the empty state instead of the cards grid", () => {
    expect(isHidden("greyypart")).toBe(false);
    expect(isHidden("cardsss")).toBe(true);
  });

  test("shows the empty favorites and emergency placeholders", () => {
    expect(isHidden("no-favorites")).toBe(false);
    expect(isHidden("mini-row-fav")).toBe(true);
    expect(isHidden("no-emergency")).toBe(false);
    expect(isHidden("mini-row-emerg")).toBe(true);
  });
});

describe("display with contacts", () => {
  test("counts totals, favorites and emergency contacts", () => {
    loadApp({
      contacts: [
        contact({ isFavorite: true }),
        contact({ isEmergency: true }),
        contact({ isFavorite: true, isEmergency: true }),
        contact(),
      ],
    });

    const numbers = [
      ...document.getElementById("changeonce").querySelectorAll(".stat-number"),
    ].map((el) => el.textContent);
    expect(numbers).toEqual(["4", "2", "2"]);
    expect(document.getElementById("manage").innerHTML).toBe(
      "Manage and organize your 4 contacts",
    );
  });

  test("renders one card per contact with its details", () => {
    loadApp({
      contacts: [
        contact({
          name: "Card One",
          phone: "01012345678",
          email: "one@example.com",
          address: "Cairo",
        }),
        contact({ name: "Card Two" }),
      ],
    });

    const cards = document.getElementById("cardsss").querySelectorAll(".contact-card");
    expect(cards).toHaveLength(2);
    const first = cards[0];
    expect(first.querySelector(".contact-name").textContent).toBe("Card One");
    expect(first.innerHTML).toContain("01012345678");
    expect(first.innerHTML).toContain("one@example.com");
    expect(first.innerHTML).toContain("Cairo");
    expect(isHidden("greyypart")).toBe(true);
    expect(isHidden("cardsss")).toBe(false);
  });

  test("uses the initial as the avatar when there is no image", () => {
    loadApp({ contacts: [contact({ name: "Zeina", image: null })] });

    const avatar = document.querySelector("#cardsss .contact-avatar");
    expect(avatar.textContent.trim()).toBe("Z");
    expect(avatar.querySelector("img")).toBeNull();
  });

  test("renders the image as the avatar when the contact has one", () => {
    loadApp({ contacts: [contact({ name: "Zeina", image: "blob:z.png" })] });

    const img = document.querySelector("#cardsss .contact-avatar img");
    expect(img.getAttribute("src")).toBe("blob:z.png");
    expect(img.getAttribute("alt")).toBe("Zeina");
  });

  test("wires the card action buttons to the contact index", () => {
    loadApp({ contacts: [contact(), contact({ name: "Second" })] });

    const second = document.getElementById("cardsss").querySelectorAll(".contact-card")[1];
    const handlers = [...second.querySelectorAll("button[onclick]")].map((b) =>
      b.getAttribute("onclick"),
    );
    expect(handlers).toEqual([
      "toggleFavorite(1)",
      "toggleEmergency(1)",
      "preupdate(1)",
      "deleteContact(1)",
    ]);
  });

  test("lists only favorites in the favorites panel", () => {
    loadApp({
      contacts: [
        contact({ name: "Fav One", isFavorite: true }),
        contact({ name: "Plain" }),
        contact({ name: "Fav Two", isFavorite: true }),
      ],
    });

    const names = [
      ...document
        .getElementById("fav-list-container")
        .querySelectorAll(".mini-contact-name"),
    ].map((el) => el.textContent);
    expect(names).toEqual(["Fav One", "Fav Two"]);
    expect(isHidden("no-favorites")).toBe(true);
  });

  test("lists only emergency contacts in the emergency panel", () => {
    loadApp({
      contacts: [
        contact({ name: "Plain" }),
        contact({ name: "Emergency One", isEmergency: true }),
      ],
    });

    const names = [
      ...document
        .getElementById("emergency-list-container")
        .querySelectorAll(".mini-contact-name"),
    ].map((el) => el.textContent);
    expect(names).toEqual(["Emergency One"]);
    expect(isHidden("no-emergency")).toBe(true);
  });

  test("renders image avatars in the favorites and emergency panels", () => {
    loadApp({
      contacts: [
        contact({
          name: "Pinned",
          image: "blob:pinned.png",
          isFavorite: true,
          isEmergency: true,
        }),
      ],
    });

    for (const containerId of ["fav-list-container", "emergency-list-container"]) {
      const img = document.querySelector(`#${containerId} .mini-avatar img`);
      expect(img.getAttribute("src")).toBe("blob:pinned.png");
      expect(img.getAttribute("alt")).toBe("Pinned");
    }
  });

  test("falls back to initials in the favorites and emergency panels", () => {
    loadApp({
      contacts: [
        contact({ name: "Nour", image: null, isFavorite: true, isEmergency: true }),
      ],
    });

    for (const containerId of ["fav-list-container", "emergency-list-container"]) {
      const avatar = document.querySelector(`#${containerId} .mini-avatar`);
      expect(avatar.textContent.trim()).toBe("N");
      expect(avatar.querySelector("img")).toBeNull();
    }
  });

  test("re-renders after the contact list changes", () => {
    loadApp({ contacts: [contact({ name: "Only" })] });

    window.toggleFavorite(0);

    expect(
      document
        .getElementById("fav-list-container")
        .querySelector(".mini-contact-name").textContent,
    ).toBe("Only");
    expect(isHidden("no-favorites")).toBe(true);
  });
});
