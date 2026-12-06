import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const SCRIPT = readFileSync(
  new URL("../js/client-side-validation.js", import.meta.url),
  "utf8",
);

// Minimal stand-in for the contact form's DOM: just what the script touches.
function loadForm() {
  const elements = {};
  const element = (id) => {
    elements[id] ??= {
      value: "",
      disabled: true,
      style: { display: "none" },
      listeners: [],
      addEventListener(type, listener) {
        if (type === "blur") this.listeners.push(listener);
      },
    };
    return elements[id];
  };
  vm.runInNewContext(SCRIPT, { document: { getElementById: element } });
  return {
    fill: (id, value) => {
      element(id).value = value;
    },
    blur: (id) => element(id).listeners.forEach((listener) => listener()),
    errorShown: (id) => element(`${id}Error`).style.display === "block",
    submitDisabled: () => element("submit-btn").disabled,
  };
}

test("blurring an empty name shows its error and keeps Send disabled", () => {
  const form = loadForm();
  form.blur("fname");
  assert.equal(form.errorShown("fname"), true);
  assert.equal(form.submitDisabled(), true);
});

test("an invalid email shows the email error", () => {
  const form = loadForm();
  form.fill("fname", "Ada");
  form.fill("email", "not-an-email");
  form.blur("email");
  assert.equal(form.errorShown("fname"), false);
  assert.equal(form.errorShown("email"), true);
  assert.equal(form.submitDisabled(), true);
});

test("Send is enabled once all three fields are valid", () => {
  const form = loadForm();
  form.fill("fname", "Ada");
  form.fill("email", "ada@example.com");
  form.fill("message", "Hello");
  form.blur("message");
  assert.equal(form.errorShown("fname"), false);
  assert.equal(form.errorShown("email"), false);
  assert.equal(form.errorShown("message"), false);
  assert.equal(form.submitDisabled(), false);
});

test("clearing a field after success disables Send again", () => {
  const form = loadForm();
  form.fill("fname", "Ada");
  form.fill("email", "ada@example.com");
  form.fill("message", "Hello");
  form.blur("message");
  form.fill("message", "");
  form.blur("message");
  assert.equal(form.errorShown("message"), true);
  assert.equal(form.submitDisabled(), true);
});
