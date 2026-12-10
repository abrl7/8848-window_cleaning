import { test } from "node:test";
import assert from "node:assert/strict";
import { customerConfirmationEmail, escapeHtml, quoteAlertEmail } from "../src/email/templates.js";

const quote = {
  services: ["residential-window-cleaning"],
  scope: "both",
  extras: [],
  propertyType: "House",
  address: "1 Main St",
  city: "Toronto",
  postalCode: "M5V 2T6",
  name: "Sam",
  phone: "4165550100",
  email: "sam@example.com",
  contactMethod: "Email",
  notes: '<a href="https://evil.example">Click me</a>',
};

test("escapeHtml turns HTML characters into harmless text", () => {
  assert.equal(escapeHtml(`<b>"Tom" & 'Jerry'</b>`), "&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;");
});

test("business alert escapes what the customer typed", () => {
  const { html, text } = quoteAlertEmail(quote, 7);
  assert.ok(!html.includes('<a href="https://evil.example">'), "raw link must not appear in the HTML");
  assert.ok(html.includes("&lt;a href="));
  assert.ok(text.includes("New quote request #7"));
});

test("customer confirmation never echoes text the visitor typed", () => {
  const evil = { ...quote, name: "Buy cheap pills at spam.example" };
  const { html, text, subject } = customerConfirmationEmail(evil);
  for (const part of [html, text, subject]) {
    assert.ok(!part.includes("spam.example"));
    assert.ok(!part.includes("evil.example"));
  }
  assert.ok(text.includes("Residential window cleaning"));
});
