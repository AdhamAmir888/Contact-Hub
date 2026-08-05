const { loadApp, contact } = require("./helpers/loadApp");

const renderedNames = () =>
  [...document.getElementById("cardsss").querySelectorAll(".contact-name")].map(
    (el) => el.textContent,
  );

const contacts = [
  contact({
    name: "Adham Amir",
    phone: "01012345678",
    email: "adham@example.com",
  }),
  contact({ name: "Basma Ali", phone: "01198765432", email: "basma@work.org" }),
  contact({ name: "Omar Adham", phone: "01555555555", email: "omar@example.com" }),
];

describe("searchContacts", () => {
  beforeEach(() => loadApp({ contacts }));

  test("matches on the name, case-insensitively", () => {
    window.searchContacts("adham");
    expect(renderedNames()).toEqual(["Adham Amir", "Omar Adham"]);
  });

  test("matches on a phone number fragment", () => {
    window.searchContacts("0119");
    expect(renderedNames()).toEqual(["Basma Ali"]);
  });

  test("matches on the email, case-insensitively", () => {
    window.searchContacts("WORK.ORG");
    expect(renderedNames()).toEqual(["Basma Ali"]);
  });

  test("renders every contact for an empty search term", () => {
    window.searchContacts("");
    expect(renderedNames()).toEqual(["Adham Amir", "Basma Ali", "Omar Adham"]);
  });

  test("renders nothing when no contact matches", () => {
    window.searchContacts("nobody");
    expect(renderedNames()).toEqual([]);
    expect(document.getElementById("cardsss").innerHTML).toBe("");
  });

  test("keeps the original indexes in the result card actions", () => {
    window.searchContacts("Omar");

    const handlers = [
      ...document
        .getElementById("cardsss")
        .querySelectorAll("button[onclick]"),
    ].map((b) => b.getAttribute("onclick"));
    expect(handlers).toEqual([
      "toggleFavorite(2)",
      "toggleEmergency(2)",
      "preupdate(2)",
      "deleteContact(2)",
    ]);
  });

  test("renders the image avatar for matching contacts that have one", () => {
    loadApp({ contacts: [contact({ name: "Zeina", image: "blob:z.png" })] });

    window.searchContacts("zei");

    const img = document.querySelector("#cardsss .contact-avatar img");
    expect(img.getAttribute("src")).toBe("blob:z.png");
  });

  test("falls back to the initial for matching contacts without an image", () => {
    window.searchContacts("Basma");
    expect(
      document.querySelector("#cardsss .contact-avatar").textContent.trim(),
    ).toBe("B");
  });
});
