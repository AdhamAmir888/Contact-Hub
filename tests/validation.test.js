const { loadApp } = require("./helpers/loadApp");

describe("validationName", () => {
  beforeEach(() => loadApp());

  test.each([
    ["Adham", true],
    ["abc", true],
    ["a_b-c 1", true],
    ["Twenty characters ok", true],
    ["ab", false],
    ["1Adham", false],
    ["_Adham", false],
    ["", false],
    ["Twenty one characters", false],
    ["Adham!", false],
  ])("returns %p -> %p", (value, expected) => {
    document.getElementById("name").value = value;
    expect(window.validationName()).toBe(expected);
  });

  test("marks the input valid and hides the message when the name is valid", () => {
    document.getElementById("name").value = "Adham Amir";
    window.validationName();

    const input = document.getElementById("name");
    expect(input.classList.contains("is-valid")).toBe(true);
    expect(input.classList.contains("is-invalid")).toBe(false);
    expect(document.getElementById("msgName").classList.contains("d-none")).toBe(
      true,
    );
  });

  test("marks the input invalid and shows the message when the name is invalid", () => {
    document.getElementById("name").value = "ab";
    window.validationName();

    const input = document.getElementById("name");
    expect(input.classList.contains("is-invalid")).toBe(true);
    expect(input.classList.contains("is-valid")).toBe(false);
    expect(document.getElementById("msgName").classList.contains("d-none")).toBe(
      false,
    );
  });

  test("clears the invalid state once the name becomes valid", () => {
    const input = document.getElementById("name");
    input.value = "ab";
    window.validationName();
    input.value = "Adham";
    window.validationName();

    expect(input.classList.contains("is-valid")).toBe(true);
    expect(input.classList.contains("is-invalid")).toBe(false);
  });
});

describe("validationPhone", () => {
  beforeEach(() => loadApp());

  test.each([
    ["01012345678", true],
    ["01112345678", true],
    ["01212345678", true],
    ["01512345678", true],
    ["01312345678", false],
    ["0101234567", false],
    ["010123456789", false],
    ["02012345678", false],
    ["0101234567a", false],
    ["", false],
  ])("returns %p -> %p", (value, expected) => {
    document.getElementById("phone").value = value;
    expect(window.validationPhone()).toBe(expected);
  });

  test("toggles the validity classes and the error message", () => {
    const input = document.getElementById("phone");
    const msg = document.getElementById("msgPhone");

    input.value = "123";
    window.validationPhone();
    expect(input.classList.contains("is-invalid")).toBe(true);
    expect(msg.classList.contains("d-none")).toBe(false);

    input.value = "01012345678";
    window.validationPhone();
    expect(input.classList.contains("is-valid")).toBe(true);
    expect(input.classList.contains("is-invalid")).toBe(false);
    expect(msg.classList.contains("d-none")).toBe(true);
  });
});

describe("validationEmail", () => {
  beforeEach(() => loadApp());

  test.each([
    ["adham@example.com", true],
    ["a.b+c@sub.domain.co", true],
    ["adham@example", false],
    ["adham.example.com", false],
    ["@example.com", false],
    ["adham@@example.com", false],
    ["adh am@example.com", false],
    ["", false],
  ])("returns %p -> %p", (value, expected) => {
    document.getElementById("email").value = value;
    expect(window.validationEmail()).toBe(expected);
  });

  test("toggles the validity classes and the error message", () => {
    const input = document.getElementById("email");
    const msg = document.getElementById("msgEmail");

    input.value = "nope";
    window.validationEmail();
    expect(input.classList.contains("is-invalid")).toBe(true);
    expect(msg.classList.contains("d-none")).toBe(false);

    input.value = "adham@example.com";
    window.validationEmail();
    expect(input.classList.contains("is-valid")).toBe(true);
    expect(msg.classList.contains("d-none")).toBe(true);
  });
});
